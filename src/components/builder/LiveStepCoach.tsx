import React, { useMemo } from 'react';
import {
  ExclamationTriangleIcon,
  CheckCircleIcon,
  SparklesIcon,
  LightBulbIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import Button from '../common/Button';
import type { ResumeDraft } from '../../data/resumeTemplates';
import type { ExperienceLevel, ResumeAnalysis } from '../../types';

interface LiveIssue {
  id: string;
  severity: 'error' | 'warning' | 'tip';
  section: string;
  message: string;
  fixLabel?: string;
  applyFix?: () => void;
}

interface LiveStepCoachProps {
  draft: ResumeDraft;
  analysis: ResumeAnalysis;
  experienceLevel: ExperienceLevel;
  onUpdateDraft: (next: ResumeDraft) => void;
}

const WEAK_OPENER_RE = /^(responsible for|worked on|helped with|assisted in|involved in|tasked with)\s+/i;

function rewriteBulletInline(bullet: string, foundKeywords: string[]): string {
  let updated = bullet
    .trim()
    .replace(/^responsible for\s+/i, 'Owned and delivered ')
    .replace(/^worked on\s+/i, 'Engineered and shipped ')
    .replace(/^helped with\s+/i, 'Collaborated to build ')
    .replace(/^assisted in\s+/i, 'Implemented and supported ')
    .replace(/^involved in\s+/i, 'Contributed to designing ')
    .replace(/^tasked with\s+/i, 'Executed ');
  updated = updated.charAt(0).toUpperCase() + updated.slice(1);

  const withoutYears = updated.replace(/\b(19|20)\d{2}\b/g, '');
  if (!/(\d+%|\$\d+|\d+\+|\b\d+x\b|\b\d{1,4}\b)/i.test(withoutYears)) {
    const cleanEnd = updated.replace(/\.$/, '');
    const hint = foundKeywords[0] ? ` using ${foundKeywords[0]}` : '';
    updated = `${cleanEnd}${hint}, improving speed/reliability by [X%] for [N+] users.`;
  }
  return updated;
}

/**
 * Watches every ResumeDraft section in real time as the user types, flagging mistakes
 * immediately with 1-click inline fixes.
 */
const LiveStepCoach: React.FC<LiveStepCoachProps> = ({
  draft,
  analysis,
  experienceLevel,
  onUpdateDraft,
}) => {
  const issues = useMemo<LiveIssue[]>(() => {
    const list: LiveIssue[] = [];

    // 1. Contact checks
    if (!draft.fullName.trim()) {
      list.push({
        id: 'missing-name',
        severity: 'error',
        section: 'Header',
        message: 'Add your full name at the top so ATS parsers identify your profile.',
      });
    }
    if (!/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(draft.email)) {
      list.push({
        id: 'invalid-email',
        severity: 'error',
        section: 'Contact',
        message: 'Enter a valid plain-text email address.',
      });
    }
    if (!/(github\.com|linkedin\.com)/i.test(draft.links)) {
      list.push({
        id: 'missing-links',
        severity: 'warning',
        section: 'Contact Links',
        message: 'Add your LinkedIn or GitHub URL in Links so recruiters can verify your work.',
      });
    }

    // 2. Summary check
    const summaryWords = draft.summary.trim() ? draft.summary.trim().split(/\s+/).length : 0;
    if (summaryWords === 0) {
      list.push({
        id: 'missing-summary',
        severity: 'warning',
        section: 'Summary',
        message: 'Your Summary is empty. Add 2–3 crisp lines tailored to your target role.',
        fixLabel: 'Draft Summary',
        applyFix: () => {
          const topSkills =
            analysis.keywords.found.slice(0, 4).join(', ') || 'React, TypeScript, Node.js, SQL';
          onUpdateDraft({
            ...draft,
            summary: `${
              experienceLevel === 'senior'
                ? 'Senior'
                : experienceLevel === 'mid'
                ? 'Full-Stack'
                : 'Computer Science'
            } ${draft.headline || 'Software Engineer'} building scalable, tested applications with ${topSkills}. Focused on measurable reliability and user impact.`,
          });
        },
      });
    } else if (summaryWords > 65) {
      list.push({
        id: 'long-summary',
        severity: 'tip',
        section: 'Summary',
        message: `Summary is ${summaryWords} words. Keep it under 55 words so recruiters reach Experience faster.`,
      });
    }

    // 3. Per-bullet Experience & Project mistake detection
    draft.experience.forEach((exp, expIdx) => {
      exp.bullets.forEach((bullet, bIdx) => {
        const trimmed = bullet.trim();
        if (!trimmed) return;
        const withoutYears = trimmed.replace(/\b(19|20)\d{2}\b/g, '');
        const hasMetric = /(\d+%|\$\d+|\d+\+|\b\d+x\b|\b\d{1,4}\b)/i.test(withoutYears);
        const hasWeakOpener = WEAK_OPENER_RE.test(trimmed);

        if (hasWeakOpener || !hasMetric) {
          list.push({
            id: `exp-${expIdx}-${bIdx}`,
            severity: hasWeakOpener ? 'error' : 'warning',
            section: `Experience • ${exp.company || exp.role || `#${expIdx + 1}`}`,
            message: hasWeakOpener
              ? `Passive opener in "${trimmed.slice(0, 48)}..." — replace with a strong action verb + metric.`
              : `No measurable metric in "${trimmed.slice(0, 48)}..." — add %, ms, users, or count.`,
            fixLabel: 'Rewrite XYZ',
            applyFix: () => {
              const nextExp = [...draft.experience];
              const nextBullets = [...exp.bullets];
              nextBullets[bIdx] = rewriteBulletInline(trimmed, analysis.keywords.found);
              nextExp[expIdx] = { ...exp, bullets: nextBullets };
              onUpdateDraft({ ...draft, experience: nextExp });
            },
          });
        }
      });
    });

    draft.projects.forEach((proj, pIdx) => {
      proj.bullets.forEach((bullet, bIdx) => {
        const trimmed = bullet.trim();
        if (!trimmed) return;
        const withoutYears = trimmed.replace(/\b(19|20)\d{2}\b/g, '');
        const hasMetric = /(\d+%|\$\d+|\d+\+|\b\d+x\b|\b\d{1,4}\b)/i.test(withoutYears);
        if (WEAK_OPENER_RE.test(trimmed) || !hasMetric) {
          list.push({
            id: `proj-${pIdx}-${bIdx}`,
            severity: 'warning',
            section: `Project • ${proj.name || `#${pIdx + 1}`}`,
            message: `Add a concrete outcome or metric to "${trimmed.slice(0, 48)}...".`,
            fixLabel: 'Rewrite XYZ',
            applyFix: () => {
              const nextProj = [...draft.projects];
              const nextBullets = [...proj.bullets];
              nextBullets[bIdx] = rewriteBulletInline(trimmed, analysis.keywords.found);
              nextProj[pIdx] = { ...proj, bullets: nextBullets };
              onUpdateDraft({ ...draft, projects: nextProj });
            },
          });
        }
      });
    });

    // 4. Missing top keywords tip
    if (analysis.keywords.missing.length > 0) {
      const topMissing = analysis.keywords.missing.slice(0, 4);
      list.push({
        id: 'missing-keywords',
        severity: 'tip',
        section: 'Skills Match',
        message: `Missing role keywords: ${topMissing.join(', ')}. Add the ones you know to Technical Skills.`,
        fixLabel: 'Add to Skills',
        applyFix: () => {
          onUpdateDraft({
            ...draft,
            skills: draft.skills.trim()
              ? `${draft.skills.trim()}\nAdditional Stack: ${topMissing.join(', ')}`
              : `Technical Skills: ${topMissing.join(', ')}`,
          });
        },
      });
    }

    // 5. Length guardrail
    const wordCount = analysis.wordCount || 0;
    if (experienceLevel === 'fresher' && wordCount > 680) {
      list.push({
        id: 'over-one-page',
        severity: 'warning',
        section: 'Page Length',
        message: `Draft is ${wordCount} words. Trim to ~350–650 words to fit cleanly on 1 page.`,
      });
    }

    return list;
  }, [draft, analysis, experienceLevel, onUpdateDraft]);

  return (
    <Card className="bg-[#faf8f5] border-[#d8e5df] no-print">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0f6b56] animate-pulse" />
          <h3 className="text-base font-bold text-[#142822]">
            Live AI Step-by-Step Mistake Watcher
          </h3>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            issues.length === 0
              ? 'bg-[#e8f3ef] text-[#0f6b56]'
              : 'bg-amber-50 text-[#c26d1f]'
          }`}
        >
          {issues.length === 0 ? 'All Clear!' : `${issues.length} suggestion(s)`}
        </span>
      </div>

      {issues.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-[#0f6b56] bg-[#e8f3ef] p-3 rounded-xl border border-[#cde3db]">
          <CheckCircleIcon className="h-5 w-5 flex-shrink-0" />
          <span>
            No formatting or phrasing mistakes detected right now—ready to export PDF or compile in
            Overleaf!
          </span>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white ${
                issue.severity === 'error'
                  ? 'border-red-200'
                  : issue.severity === 'warning'
                  ? 'border-amber-200'
                  : 'border-[#e6e0d4]'
              }`}
            >
              <div className="flex items-start gap-2">
                {issue.severity === 'tip' ? (
                  <LightBulbIcon className="h-4 w-4 text-[#0f6b56] mt-0.5 flex-shrink-0" />
                ) : (
                  <ExclamationTriangleIcon
                    className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                      issue.severity === 'error' ? 'text-red-600' : 'text-[#c26d1f]'
                    }`}
                  />
                )}
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#4a5953]">
                    {issue.section}
                  </div>
                  <div className="text-xs text-[#142822] mt-0.5">{issue.message}</div>
                </div>
              </div>

              {issue.applyFix && issue.fixLabel && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={issue.applyFix}
                  className="flex-shrink-0 text-xs"
                >
                  <SparklesIcon className="h-3.5 w-3.5 mr-1 text-[#0f6b56]" />
                  {issue.fixLabel}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default LiveStepCoach;
