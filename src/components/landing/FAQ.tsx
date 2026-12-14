import React, { useState } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import Card from '../common/Card';

const faqs = [
  {
    question: 'What is an ATS and why does it matter?',
    answer:
      'An Applicant Tracking System (ATS) is software used by employers to filter resumes before they reach human recruiters. Structuring your sections and keywords cleanly ensures your application is parsed accurately.',
  },
  {
    question: 'How is my ATS score calculated?',
    answer:
      'We extract real text from your PDF or DOCX resume and evaluate keyword match against your target role or pasted job description, section structure, formatting length, quantified experience bullets, and education.',
  },
  {
    question: 'What file formats do you support?',
    answer:
      'We support text-based PDF and DOCX uploads up to 5MB, as well as direct resume text pasting.',
  },
  {
    question: 'Can I compare my resume against a specific job description?',
    answer:
      'Yes! Paste any target job description before uploading or analyzing your resume to see matched vs. missing keywords tailored to that posting.',
  },
  {
    question: 'How long does the analysis take?',
    answer:
      'Analysis completes within a couple of seconds, giving you immediate scores, weak-bullet highlights, and prioritized recommendations.',
  },
  {
    question: 'Can I delete my uploaded resumes?',
    answer:
      'Yes. Your resume history is scoped to your authenticated session and you can delete any entry anytime from the dashboard.',
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-gray-600">Everything you need to know about ATSChecker</p>
        </div>

        <div className="space-y-4">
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
                  <h3 className="text-lg font-semibold text-gray-900 pr-4">{faq.question}</h3>
                  <ChevronDownIcon
                    className={`h-5 w-5 text-gray-500 transition-transform duration-200 flex-shrink-0 ${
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
                    <p className="mt-4 text-gray-600 leading-relaxed">{faq.answer}</p>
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
