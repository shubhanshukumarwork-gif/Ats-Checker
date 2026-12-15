import React, { useState } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import Card from '../common/Card';

const faqs = [
  {
    question: 'How accurate is the Fresher vs. FAANG pass verdict?',
    answer:
      'Every score is computed directly from the text extracted from your PDF or DOCX—never random numbers. Fresher mode evaluates projects, skills, and education on a 70%+ pass bar, while FAANG mode enforces an 80%+ bar checking CS fundamentals and Google XYZ impact metrics. Pasting your target Job Description makes keyword matching far more accurate.',
  },
  {
    question: 'Where do the Top Resumes Showcase examples come from?',
    answer:
      'Only from publicly shared open-source developer portfolios (such as public GitHub profiles) and explicit user opt-ins scoring 80%+. Personal phone numbers and private emails are automatically scrubbed, and we never scrape private LinkedIn or Discord profiles.',
  },
  {
    question: 'Can I actually fix mistakes and download my improved resume?',
    answer:
      'Yes. On the Results page you can click 1-Click Auto-Fix & Edit to load your own parsed resume into any of the 10 templates with passive bullets strengthened, or download the Auto-Fixed PDF / Word (.doc) directly from Results.',
  },
  {
    question: 'Is everything really 100% free?',
    answer:
      'Yes—ATS scoring, Fresher/FAANG calibration, the 10-template Resume Builder, PDF & Word downloads, the Top Resumes Showcase, and the AI Fix Assistant chat box are all completely free.',
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-[#faf8f5]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mb-3">
            Honest Answers
          </h2>
          <p className="text-[#4a5953]">How ATSChecker works under the hood</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <Card key={faq.question} padding="md">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between text-left cursor-pointer"
                >
                  <h3 className="text-base font-semibold text-[#142822] pr-4">{faq.question}</h3>
                  <ChevronDownIcon
                    className={`h-5 w-5 text-[#4a5953] transition-transform duration-200 flex-shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="mt-3 text-sm text-[#4a5953] leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
