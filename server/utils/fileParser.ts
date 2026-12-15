import path from 'node:path';
import JSZip from 'jszip';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_DOCX_UNCOMPRESSED_BYTES = 20 * 1024 * 1024; // 20MB zip-bomb cap

export class FileValidationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'FileValidationError';
    this.statusCode = statusCode;
  }
}

/**
 * Sanitizes an uploaded filename for safe display (strips any directory traversal sequences).
 */
export function sanitizeDisplayFileName(originalName: string): string {
  const base = path.basename(originalName || 'resume.pdf').replace(/[\u0000-\u001f\u007f]/g, '');
  return base.slice(0, 180) || 'resume.pdf';
}

function hasPdfMagicBytes(buffer: Buffer): boolean {
  const header = buffer.subarray(0, 1024).toString('latin1');
  return header.includes('%PDF-');
}

function hasZipMagicBytes(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07) &&
    (buffer[3] === 0x04 || buffer[3] === 0x06 || buffer[3] === 0x08)
  );
}

function decodeXmlEntities(xmlText: string): string {
  return xmlText
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function extractTextFromSafeDocxXml(xml: string): string {
  // Reject DTD / external entity / XInclude declarations to prevent XXE
  if (/<!DOCTYPE|<!ENTITY|<xi:include/i.test(xml)) {
    throw new FileValidationError('Unsafe XML directives detected inside DOCX archive.', 400);
  }

  // Convert paragraph/line breaks cleanly before stripping tags
  const withBreaks = xml
    .replace(/<\/w:p>/g, '\n')
    .replace(/<w:br\b[^>]*\/>/g, '\n')
    .replace(/<w:tab\b[^>]*\/>/g, ' ');

  const textRuns: string[] = [];
  const tagStrip = withBreaks.replace(/<[^>]+>/g, '');
  for (const line of tagStrip.split('\n')) {
    const cleaned = decodeXmlEntities(line).replace(/\s+/g, ' ').trim();
    if (cleaned) textRuns.push(cleaned);
  }

  return textRuns.join('\n');
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const entryNames = Object.keys(zip.files);

  if (!entryNames.includes('word/document.xml')) {
    throw new FileValidationError('Invalid DOCX file: missing word/document.xml.', 400);
  }

  let totalUncompressed = 0;
  for (const name of entryNames) {
    // Guard against zip-slip path traversal
    if (name.includes('..') || path.isAbsolute(name) || name.includes('\\')) {
      throw new FileValidationError('Invalid archive entry path inside DOCX.', 400);
    }
    const entry = zip.files[name];
    if (!entry.dir && /\.(xml|rels)$/i.test(name)) {
      const content = await entry.async('string');
      totalUncompressed += Buffer.byteLength(content, 'utf8');
      if (totalUncompressed > MAX_DOCX_UNCOMPRESSED_BYTES) {
        throw new FileValidationError('DOCX archive exceeds safe uncompressed size limit.', 400);
      }
      if (/<!DOCTYPE|<!ENTITY|<xi:include/i.test(content)) {
        throw new FileValidationError('Unsafe XML directives detected in DOCX file.', 400);
      }
    }
  }

  const targetXmlPaths = entryNames.filter((name) =>
    /^word\/(document|header\d+|footer\d+)\.xml$/i.test(name)
  );

  const sections: string[] = [];
  for (const xmlPath of targetXmlPaths) {
    const xml = await zip.files[xmlPath].async('string');
    const extracted = extractTextFromSafeDocxXml(xml);
    if (extracted) sections.push(extracted);
  }

  const combined = sections.join('\n').trim();
  if (!combined) {
    throw new FileValidationError('Could not extract readable text from DOCX file.', 400);
  }
  return combined;
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  const { extractText } = await import('unpdf');
  const uint8 = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const result = await extractText(uint8, { mergePages: true });
  const text = (Array.isArray(result.text) ? result.text.join('\n') : result.text || '').trim();
  if (!text) {
    throw new FileValidationError(
      'Could not extract selectable text from this PDF. Please upload a text-based PDF or DOCX.',
      400
    );
  }
  return text;
}

/**
 * Validates file magic bytes, extension, and size, then extracts plain text safely.
 */
export async function parseResumeBuffer(
  buffer: Buffer,
  originalFileName: string
): Promise<{ fileName: string; fileType: 'pdf' | 'docx'; text: string }> {
  if (!buffer || buffer.length === 0) {
    throw new FileValidationError('Uploaded file is empty.', 400);
  }
  if (buffer.length > MAX_RESUME_BYTES) {
    throw new FileValidationError('File exceeds the 5MB upload limit.', 400);
  }

  const fileName = sanitizeDisplayFileName(originalFileName);
  const ext = path.extname(fileName).toLowerCase();

  if (ext === '.pdf') {
    if (!hasPdfMagicBytes(buffer)) {
      throw new FileValidationError('File content does not match a valid PDF header.', 400);
    }
    const text = await extractPdfText(buffer);
    return { fileName, fileType: 'pdf', text };
  }

  if (ext === '.docx') {
    if (!hasZipMagicBytes(buffer)) {
      throw new FileValidationError('File content does not match a valid DOCX archive.', 400);
    }
    const text = await extractDocxText(buffer);
    return { fileName, fileType: 'docx', text };
  }

  throw new FileValidationError('Unsupported file format. Only PDF and DOCX files are allowed.', 400);
}
