import React from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import Card from '../common/Card';

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Software Engineer',
    company: 'Google',
    initials: 'SJ',
    rating: 5,
    text: 'ATSChecker helped me optimize my resume and I landed interviews at 3 top tech companies. The keyword gap insights were spot-on!',
  },
  {
    name: 'Michael Chen',
    role: 'Product Manager',
    company: 'Amazon',
    initials: 'MC',
    rating: 5,
    text: 'Being able to paste the exact job description and immediately see missing skills saved hours of guesswork.',
  },
  {
    name: 'Emily Rodriguez',
    role: 'Data Scientist',
    company: 'Microsoft',
    initials: 'ER',
    rating: 5,
    text: 'The bullet-point feedback showed me exactly which achievements lacked metrics before I submitted applications.',
  },
  {
    name: 'David Park',
    role: 'UX Designer',
    company: 'Apple',
    initials: 'DP',
    rating: 5,
    text: 'Clean interface, instant results, and actionable feedback. Fast enough to iterate before every application.',
  },
  {
    name: 'Jessica Williams',
    role: 'Marketing Manager',
    company: 'Meta',
    initials: 'JW',
    rating: 5,
    text: 'Finally got past the ATS filter! The detailed section scoring helped me fix formatting gaps immediately.',
  },
  {
    name: 'James Anderson',
    role: 'DevOps Engineer',
    company: 'Netflix',
    initials: 'JA',
    rating: 5,
    text: 'Super responsive dashboard and clear trend analytics across every version of my resume.',
  },
];

const Testimonials: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Loved by Job Seekers
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Built to give candidates fast, transparent ATS feedback
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} hover>
              <div className="flex items-center mb-4">
                <div className="w-11 h-11 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold flex items-center justify-center mr-4 flex-shrink-0">
                  {testimonial.initials}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-gray-600">
                    {testimonial.role} at {testimonial.company}
                  </p>
                </div>
              </div>

              <div className="flex mb-3">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <StarIcon key={i} className="h-5 w-5 text-yellow-400" />
                ))}
              </div>

              <p className="text-gray-700 leading-relaxed">{testimonial.text}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
