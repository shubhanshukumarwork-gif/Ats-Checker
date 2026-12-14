import crypto from 'node:crypto';
import path from 'node:path';
import { Router, type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.ts';
import { db } from '../store/db.ts';
import {
  FileValidationError,
  MAX_RESUME_BYTES,
  parseResumeBuffer,
  sanitizeDisplayFileName,
} from '../utils/fileParser.ts';
import { analyzeResumeContent } from '../services/atsAnalyzer.ts';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new FileValidationError('Only PDF and DOCX files are allowed.', 400));
      return;
    }
    cb(null, true);
  },
});

function handleSingleUpload(req: Request, res: Response, next: NextFunction): void {
  upload.single('resume')(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large. Maximum size is 5MB.'
          : 'Invalid file upload request.';
      res.status(400).json({ error: msg });
      return;
    }
    if (err instanceof FileValidationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(400).json({ error: 'Unable to process uploaded file.' });
  });
}

export function createResumesRouter(): Router {
  const router = Router();

  // Require authentication on every resume endpoint
  router.use(requireAuth);

  router.get('/', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const resumes = db.listResumesForUser(req.user!.id);
    res.json(resumes);
  });

  router.post('/upload', handleSingleUpload, async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Please attach a PDF or DOCX resume file.' });
        return;
      }

      const jobDescription =
        typeof req.body?.jobDescription === 'string'
          ? req.body.jobDescription.slice(0, 8000)
          : undefined;
      const targetRole =
        typeof req.body?.targetRole === 'string'
          ? req.body.targetRole.trim().slice(0, 100)
          : undefined;

      // TODO(security): Integrate external malware scanning / CDR sanitization for untrusted PDF/DOCX uploads in multi-tenant production.
      const parsed = await parseResumeBuffer(req.file.buffer, req.file.originalname);

      const resumeId = crypto.randomUUID();
      const analysis = await analyzeResumeContent({
        resumeId,
        fileName: parsed.fileName,
        resumeText: parsed.text,
        jobDescription,
        targetRole,
      });

      const resumeRecord = {
        id: resumeId,
        userId: req.user!.id,
        fileName: parsed.fileName,
        uploadDate: analysis.createdAt,
        atsScore: analysis.scores.overall,
        status: 'completed' as const,
        targetRole: analysis.targetRole,
        analysisSource: analysis.analysisSource,
      };

      db.saveResumeWithAnalysis(resumeRecord, {
        ...analysis,
        userId: req.user!.id,
      });

      const { userId: _uid, ...publicResume } = resumeRecord;
      res.status(201).json({ resume: publicResume, analysis });
    } catch (err) {
      if (err instanceof FileValidationError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      console.error('[resumes/upload] error:', (err as Error).message);
      res.status(500).json({ error: 'Failed to analyze resume.' });
    }
  });

  router.post('/analyze-text', async (req: Request, res: Response) => {
    try {
      const { resumeText, fileName, jobDescription, targetRole } = req.body as {
        resumeText?: string;
        fileName?: string;
        jobDescription?: string;
        targetRole?: string;
      };

      const cleanText = typeof resumeText === 'string' ? resumeText.trim() : '';
      if (cleanText.length < 60) {
        res.status(400).json({ error: 'Please provide at least 60 characters of resume text.' });
        return;
      }
      if (cleanText.length > 50000) {
        res.status(400).json({ error: 'Resume text exceeds maximum allowed length.' });
        return;
      }

      const safeFileName = sanitizeDisplayFileName(fileName || 'Pasted_Resume.txt');
      const resumeId = crypto.randomUUID();
      const analysis = await analyzeResumeContent({
        resumeId,
        fileName: safeFileName,
        resumeText: cleanText,
        jobDescription: typeof jobDescription === 'string' ? jobDescription.slice(0, 8000) : undefined,
        targetRole: typeof targetRole === 'string' ? targetRole.trim().slice(0, 100) : undefined,
      });

      const resumeRecord = {
        id: resumeId,
        userId: req.user!.id,
        fileName: safeFileName,
        uploadDate: analysis.createdAt,
        atsScore: analysis.scores.overall,
        status: 'completed' as const,
        targetRole: analysis.targetRole,
        analysisSource: analysis.analysisSource,
      };

      db.saveResumeWithAnalysis(resumeRecord, {
        ...analysis,
        userId: req.user!.id,
      });

      const { userId: _uid, ...publicResume } = resumeRecord;
      res.status(201).json({ resume: publicResume, analysis });
    } catch (err) {
      console.error('[resumes/analyze-text] error:', (err as Error).message);
      res.status(500).json({ error: 'Failed to analyze resume text.' });
    }
  });

  router.get('/:id/analysis', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const analysis = db.getAnalysisForUser(String(req.params.id), req.user!.id);
    if (!analysis) {
      res.status(404).json({ error: 'Resume analysis not found.' });
      return;
    }
    res.json(analysis);
  });

  router.delete('/:id', (req: Request, res: Response) => {
    const deleted = db.deleteResumeForUser(String(req.params.id), req.user!.id);
    if (!deleted) {
      res.status(404).json({ error: 'Resume not found.' });
      return;
    }
    res.json({ ok: true });
  });

  return router;
}
