import type { ResumeDraft, ResumeTemplateSpec } from '../data/resumeTemplates';

/**
 * Escapes special LaTeX characters cleanly for safe compilation in Overleaf / pdflatex.
 */
export function escapeLatex(input: string): string {
  return (input || '')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

function hexToRgbTuple(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '15, 107, 86';
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return '15, 107, 86';
  return `${r}, ${g}, ${b}`;
}

function formatLatexLink(rawLink: string): string {
  const trimmed = rawLink.trim();
  if (!trimmed) return '';
  const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const label = trimmed.replace(/^https?:\/\/(www\.)?/i, '').slice(0, 34);
  return `\\href{${href}}{\\underline{${escapeLatex(label)}${trimmed.length > 34 ? '...' : ''}}}`;
}

/**
 * Generates clean, Overleaf-compilable LaTeX (.tex) source tailored to each template's layout.
 */
export function generateLatexFromDraft(
  draft: ResumeDraft,
  template: ResumeTemplateSpec,
  checkerUrl = 'https://ats-resume-checker-front-c77ea.web.app/dashboard'
): string {
  const accentRgb = hexToRgbTuple(template.accentColor);
  const isSans = template.fontStyle !== 'serif';
  const headerAlignBegin = template.headerAlign === 'center' ? '\\begin{center}' : '\\begin{flushleft}';
  const headerAlignEnd = template.headerAlign === 'center' ? '\\end{center}' : '\\end{flushleft}';

  // Sans fonts (Helvetica) don't have true small-caps in standard TeXLive, which caused glyph bugs with \&
  const sectionHeadingFont = isSans ? '\\bfseries\\large' : '\\scshape\\large';
  const showHeaderBand = template.id === 'modern-ats-safe';

  const contactItems = [draft.location, draft.phone, draft.email, draft.links]
    .filter((x) => x && x.trim())
    .map((x) => escapeLatex(x.trim()))
    .join(' $|$ ');

  const renderLatexSection = (key: ResumeTemplateSpec['sectionOrder'][number]): string => {
    switch (key) {
      case 'summary':
        if (!draft.summary.trim()) return '';
        return `\\section{Summary}\n\\small{${escapeLatex(draft.summary.trim())}}\n`;

      case 'education':
        if (!draft.education.trim()) return '';
        return `\\section{Education}\n\\small{${escapeLatex(draft.education.trim()).replace(/\n/g, ' \\\\ ')}}\n`;

      case 'skills': {
        if (!draft.skills.trim()) return '';
        const skillLines = draft.skills
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .map((line) => {
            const colonIdx = line.indexOf(':');
            if (colonIdx > 0 && colonIdx < 28) {
              const label = escapeLatex(line.slice(0, colonIdx + 1));
              const rest = escapeLatex(line.slice(colonIdx + 1).trim());
              return `\\textbf{${label}} ${rest} \\\\`;
            }
            return `${escapeLatex(line)} \\\\`;
          })
          .join('\n  ');
        return `\\section{Technical Skills}\n\\begin{itemize}[leftmargin=0.0in, label={}]\n  \\small{\\item{\n  ${skillLines}\n  }}\n\\end{itemize}\n`;
      }

      case 'experience': {
        if (draft.experience.length === 0) return '';
        const items = draft.experience
          .map((exp) => {
            const bullets = exp.bullets
              .filter((b) => b.trim())
              .map((b) => `    \\resumeItem{${escapeLatex(b.trim())}}`)
              .join('\n');
            return `  \\resumeSubheading\n    {${escapeLatex(exp.role || 'Role')}}{${escapeLatex(exp.period)}}\n    {${escapeLatex(exp.company)}}{${escapeLatex(exp.location)}}\n  \\resumeItemListStart\n${bullets}\n  \\resumeItemListEnd`;
          })
          .join('\n');
        return `\\section{Experience}\n\\resumeSubHeadingListStart\n${items}\n\\resumeSubHeadingListEnd\n`;
      }

      case 'projects': {
        if (draft.projects.length === 0) return '';
        const items = draft.projects
          .map((proj) => {
            const bullets = proj.bullets
              .filter((b) => b.trim())
              .map((b) => `    \\resumeItem{${escapeLatex(b.trim())}}`)
              .join('\n');
            const heading = `\\textbf{${escapeLatex(proj.name || 'Project')}}${
              proj.tech ? ` $|$ \\emph{${escapeLatex(proj.tech)}}` : ''
            }`;
            const formattedLink = proj.link ? formatLatexLink(proj.link) : '';
            return `  \\resumeProjectHeading\n    {${heading}}{${formattedLink}}\n  \\resumeItemListStart\n${bullets}\n  \\resumeItemListEnd`;
          })
          .join('\n');
        return `\\section{Projects}\n\\resumeSubHeadingListStart\n${items}\n\\resumeSubHeadingListEnd\n`;
      }

      case 'certifications':
        if (!draft.certifications.trim()) return '';
        return `\\section{Certifications and Achievements}\n\\small{${escapeLatex(draft.certifications.trim()).replace(/\n/g, ' \\\\ ')}}\n`;
    }
  };

  const bodySections = template.sectionOrder
    .map(renderLatexSection)
    .filter(Boolean)
    .join('\n');

  const headerBlock = showHeaderBand
    ? `\\noindent\\colorbox{AccentColor!10}{\\parbox{\\dimexpr\\textwidth-2\\fboxsep\\relax}{
  \\vspace{4pt}
  ${headerAlignBegin}
    {\\Huge \\textbf{\\color{AccentColor}${escapeLatex(draft.fullName || 'Your Name')}}} \\\\[4pt]
    ${draft.headline ? `{\\small \\textbf{${escapeLatex(draft.headline)}}} \\\\[3pt]\n    ` : ''}\\footnotesize ${contactItems}
  ${headerAlignEnd}
  \\vspace{2pt}
}}`
    : `${headerAlignBegin}
  {\\Huge \\textbf{${escapeLatex(draft.fullName || 'Your Name')}}} \\\\[4pt]
  ${draft.headline ? `{\\small \\color{AccentColor} \\textbf{${escapeLatex(draft.headline)}}} \\\\[3pt]\n  ` : ''}\\footnotesize ${contactItems}
${headerAlignEnd}`;

  return `%---------------------------------------------------------
% ATSChecker Studio — ${template.name} (${template.platform})
% Ready to compile in Overleaf (pdflatex).
% After downloading your PDF, verify your ATS score & fixes at:
% ${checkerUrl}
%---------------------------------------------------------
\\documentclass[letterpaper,10.5pt]{article}

\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage[usenames,dvipsnames]{xcolor}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage[T1]{fontenc}
${isSans ? '\\usepackage{helvet}\n\\renewcommand{\\familydefault}{\\sfdefault}\n' : ''}\\input{glyphtounicode}
\\pdfgentounicode=1

\\definecolor{AccentColor}{RGB}{${accentRgb}}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1.0in}
\\addtolength{\\topmargin}{-0.55in}
\\addtolength{\\textheight}{1.1in}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\titleformat{\\section}{
  \\vspace{-5pt}${sectionHeadingFont}\\raggedright\\color{AccentColor}
}{}{0em}{}[\\color{AccentColor}\\titlerule \\vspace{-4pt}]

\\newcommand{\\resumeItem}[1]{\\item\\small{#1 \\vspace{-2pt}}}
\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.99\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & \\small #2 \\\\
      \\textit{\\small #3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-5pt}
}
\\newcommand{\\resumeProjectHeading}[2]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.99\\textwidth}[t]{p{0.76\\textwidth}@{\\extracolsep{\\fill}}r}
      \\small\\raggedright #1 & \\small #2 \\\\
    \\end{tabular*}\\vspace{-5pt}
}
\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.0in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}[leftmargin=0.18in]}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-4pt}}

\\begin{document}

${headerBlock}
\\vspace{-6pt}

${bodySections}
\\end{document}
`;
}

/**
 * Strips LaTeX commands to extract readable plain text so raw .tex resumes can be ATS-scored directly.
 */
export function extractPlainTextFromLatex(tex: string): string {
  return (tex || '')
    .replace(/%.*$/gm, '')
    .replace(/\\documentclass[\s\S]*?\\begin\{document\}/g, '')
    .replace(/\\end\{document\}/g, '')
    .replace(/\\resumeItem\{([^}]*)\}/g, '- $1\n')
    .replace(/\\section\*?\{([^}]*)\}/g, '\n$1\n')
    .replace(/\\textbf\{([^}]*)\}/g, '$1')
    .replace(/\\textit\{([^}]*)\}/g, '$1')
    .replace(/\\emph\{([^}]*)\}/g, '$1')
    .replace(/\\href\{[^}]*\}\{([^}]*)\}/g, '$1')
    .replace(/\\resumeSubheading\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '$1 | $3 | $2 | $4\n')
    .replace(/\\resumeProjectHeading\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '$1 | $2\n')
    .replace(/\\([&%$#_{}])/g, '$1')
    .replace(/\\\\/g, '\n')
    .replace(/\\[a-zA-Z]+\*?(\[[^\]]*\])?/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
