import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import Card from '../common/Card';

const faqs = [
  {
    question: 'What is an ATS and why does it matter?',
    answer: 'An Applicant Tracking System (ATS) is software used by employers to filter resumes before they reach human recruiters. Over 90% of large companies use ATS, making it crucial that your resume is optimized to pass through these systems.',
  },
  {
    question: 'How accurate is the ATS score?',
    answer: 'Our AI-powered algorithm analyzes resumes using the same criteria as major ATS systems. We continuously update our scoring system based on the latest ATS technologies to ensure accuracy.',
  },
  {
    question: 'What file formats do you support?',
    answer: 'We support PDF and DOCX file formats, which are the most commonly accepted formats by ATS systems. We recommend using PDF for the best formatting consistency.',
  },
  {
    question: 'Can I analyze multiple resumes?',
    answer: 'Yes! Pro and Enterprise plans allow unlimited resume analyses. You can test different versions of your resume or optimize resumes for different job positions.',
  },
  {
    question: 'How long does the analysis take?',
    answer: 'Our AI analysis typically completes within seconds. You\'ll get instant feedback on your ATS score along with detailed recommendations for improvement.',
  },
  {
    question: 'Do you store my resume?',
    answer: 'We securely store your resume history for your convenience, but you can delete them anytime. We never share your data with third parties and all data is encrypted.',
  },
  {
    question: 'What makes your service different?',
    answer: 'We combine advanced AI analysis with real ATS parsing technology. Our suggestions are based on actual data from successful job applications and we provide actionable, specific recommendations.',
  },
  {
    question: 'Can I get a refund?',
    answer: 'We offer a 14-day money-back guarantee on all paid plans. If you\'re not satisfied with the service, we\'ll provide a full refund, no questions asked.',
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-gray-600">
            Everything you need to know about ATSChecker
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
            >
              <Card padding="md" className="cursor-pointer">
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <h3 className="text-lg font-semibold text-gray-900 pr-4">
                    {faq.question}
                  </h3>
                  <ChevronDownIcon
                    className={`h-5 w-5 text-gray-500 transition-transform flex-shrink-0 ${
                      openIndex === index ? 'transform rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 text-gray-600 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
