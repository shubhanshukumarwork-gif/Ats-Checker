import React from 'react';
import Card from '../common/Card';

const notes = [
  {
    name: 'Aarav K.',
    role: 'B.Tech CS Final Year',
    quote:
      'Switching to Fresher Mode stopped penalizing me for not having 3 years of job history and showed me my project bullets had zero numbers. Fixed 4 bullets and downloaded a clean Jake-style PDF in ten minutes.',
  },
  {
    name: 'Meera S.',
    role: 'Backend Developer (3 yrs)',
    quote:
      'Comparing my resume against a real Senior Backend JD caught Redis, Kafka, and idempotency gaps right away. Being able to study 90%+ resumes in the Showcase made rewriting way easier.',
  },
  {
    name: 'Devansh P.',
    role: 'Frontend Engineer',
    quote:
      'Most ATS sites lock your fixed resume behind a $29 paywall after showing a fake score. Having the 1-Click Auto-Fix, Word/PDF download, and chat coach all free is refreshing.',
  },
];

const Testimonials: React.FC = () => {
  return (
    <section className="py-20 bg-white border-b border-[#e6e0d4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0f6b56]">
            Why Candidates Use It
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#142822] mt-2">
            Designed around real application bottlenecks.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {notes.map((item) => (
            <Card key={item.name} className="bg-[#faf8f5] flex flex-col justify-between">
              <p className="text-sm text-[#142822] leading-relaxed mb-6">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="pt-4 border-t border-[#e6e0d4]">
                <div className="text-sm font-bold text-[#142822]">{item.name}</div>
                <div className="text-xs text-[#4a5953]">{item.role}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
