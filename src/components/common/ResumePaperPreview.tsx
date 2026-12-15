import React from 'react';
import type { ResumeDraft, ResumeTemplateSpec } from '../../data/resumeTemplates';

interface ResumePaperPreviewProps {
  draft: ResumeDraft;
  template: ResumeTemplateSpec;
  compact?: boolean;
  className?: string;
}

/**
 * Renders an authentic, ATS-clean visual resume sheet for any ResumeDraft and ResumeTemplateSpec.
 * Shared across the Resume Builder, Top Resumes Showcase, and Home Page miniature previews.
 */
const ResumePaperPreview: React.FC<ResumePaperPreviewProps> = ({
  draft,
  template,
  compact = false,
  className = '',
}) => {
  const fontClass = template.fontStyle === 'serif' ? 'font-editorial' : 'font-sans';

  const renderSection = (sectionKey: ResumeTemplateSpec['sectionOrder'][number]) => {
    const headingStyle = {
      color: template.accentColor,
      borderColor: template.accentColor,
    };

    const headingCls = compact
      ? 'text-[9px] font-bold uppercase tracking-wider border-b pb-0.5 mb-1'
      : 'text-xs font-bold uppercase tracking-wider border-b pb-0.5 mb-1.5';

    const bodyCls = compact ? 'text-[9px] text-[#142822] leading-snug' : 'text-xs text-[#142822] leading-relaxed';

    switch (sectionKey) {
      case 'summary':
        if (!draft.summary.trim()) return null;
        return (
          <section key="summary" className={compact ? 'mb-2' : 'mb-4'}>
            <h3 style={headingStyle} className={headingCls}>
              Summary
            </h3>
            <p className={`${bodyCls} ${compact ? 'line-clamp-2' : ''}`}>{draft.summary}</p>
          </section>
        );
      case 'education':
        if (!draft.education.trim()) return null;
        return (
          <section key="education" className={compact ? 'mb-2' : 'mb-4'}>
            <h3 style={headingStyle} className={headingCls}>
              Education
            </h3>
            <p className={`${bodyCls} whitespace-pre-line ${compact ? 'line-clamp-1' : ''}`}>
              {draft.education}
            </p>
          </section>
        );
      case 'skills':
        if (!draft.skills.trim()) return null;
        return (
          <section key="skills" className={compact ? 'mb-2' : 'mb-4'}>
            <h3 style={headingStyle} className={headingCls}>
              Technical Skills
            </h3>
            <p className={`${bodyCls} whitespace-pre-line ${compact ? 'line-clamp-2' : ''}`}>
              {draft.skills}
            </p>
          </section>
        );
      case 'experience': {
        if (draft.experience.length === 0) return null;
        const visibleExp = compact ? draft.experience.slice(0, 1) : draft.experience;
        return (
          <section key="experience" className={compact ? 'mb-2' : 'mb-4'}>
            <h3 style={headingStyle} className={headingCls}>
              Experience
            </h3>
            <div className={compact ? 'space-y-1' : 'space-y-2.5'}>
              {visibleExp.map((exp, idx) => (
                <div key={idx}>
                  <div
                    className={`flex justify-between items-baseline font-semibold text-[#142822] ${
                      compact ? 'text-[9px]' : 'text-xs'
                    }`}
                  >
                    <span className="truncate">
                      {exp.role || 'Role Title'}
                      {exp.company ? ` — ${exp.company}` : ''}
                    </span>
                    <span className="font-normal text-[#4a5953] flex-shrink-0 ml-2">
                      {exp.period}
                    </span>
                  </div>
                  {!compact && exp.location && (
                    <div className="text-[11px] italic text-[#4a5953] mb-1">{exp.location}</div>
                  )}
                  <ul className={`list-disc ${compact ? 'pl-3 space-y-0.5' : 'pl-4 space-y-0.5 mt-0.5'}`}>
                    {(compact ? exp.bullets.slice(0, 2) : exp.bullets)
                      .filter((b) => b.trim())
                      .map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className={`${bodyCls} ${compact ? 'line-clamp-1' : ''}`}
                        >
                          {b}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      }
      case 'projects': {
        if (draft.projects.length === 0) return null;
        const visibleProj = compact ? draft.projects.slice(0, 1) : draft.projects;
        return (
          <section key="projects" className={compact ? 'mb-2' : 'mb-4'}>
            <h3 style={headingStyle} className={headingCls}>
              Projects
            </h3>
            <div className={compact ? 'space-y-1' : 'space-y-2.5'}>
              {visibleProj.map((proj, idx) => (
                <div key={idx}>
                  <div
                    className={`flex justify-between items-baseline font-semibold text-[#142822] ${
                      compact ? 'text-[9px]' : 'text-xs'
                    }`}
                  >
                    <span className="truncate">
                      {proj.name || 'Project Name'}
                      {proj.tech ? (
                        <span className="font-normal text-[#4a5953]"> | {proj.tech}</span>
                      ) : null}
                    </span>
                    {!compact && proj.link && (
                      <span className="font-normal text-[11px] text-[#0f6b56]">{proj.link}</span>
                    )}
                  </div>
                  <ul className={`list-disc ${compact ? 'pl-3 space-y-0.5' : 'pl-4 space-y-0.5 mt-1'}`}>
                    {(compact ? proj.bullets.slice(0, 1) : proj.bullets)
                      .filter((b) => b.trim())
                      .map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className={`${bodyCls} ${compact ? 'line-clamp-1' : ''}`}
                        >
                          {b}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      }
      case 'certifications':
        if (!draft.certifications.trim() || compact) return null;
        return (
          <section key="certifications" className="mb-2">
            <h3 style={headingStyle} className={headingCls}>
              Certifications &amp; Achievements
            </h3>
            <p className={`${bodyCls} whitespace-pre-line`}>{draft.certifications}</p>
          </section>
        );
    }
  };

  return (
    <div
      className={`bg-white border border-[#dfd8ca] rounded-2xl ${
        compact ? 'p-4 shadow-xs' : 'p-7 sm:p-8 shadow-md'
      } ${fontClass} ${className}`}
    >
      <header
        className={`${compact ? 'mb-2 pb-1.5 border-b' : 'mb-4 pb-3 border-b-2'} ${
          template.headerAlign === 'center' ? 'text-center' : 'text-left'
        }`}
        style={{ borderColor: template.accentColor }}
      >
        <h2
          className={`font-bold text-[#142822] truncate ${
            compact ? 'text-sm' : 'text-2xl'
          }`}
        >
          {draft.fullName || 'Your Name'}
        </h2>
        {draft.headline && (
          <p
            className={`font-semibold truncate ${
              compact ? 'text-[9px]' : 'text-xs mt-0.5'
            }`}
            style={{ color: template.accentColor }}
          >
            {draft.headline}
          </p>
        )}
        <p
          className={`text-[#4a5953] truncate ${
            compact ? 'text-[8px] mt-0.5' : 'text-[11px] mt-1'
          }`}
        >
          {[draft.location, draft.phone, draft.email, draft.links]
            .filter(Boolean)
            .join('  |  ')}
        </p>
      </header>

      {template.sectionOrder.map((key) => renderSection(key))}
    </div>
  );
};

export default ResumePaperPreview;
