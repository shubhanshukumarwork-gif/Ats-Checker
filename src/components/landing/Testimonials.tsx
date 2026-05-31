import React from 'react';
import { motion } from 'framer-motion';
import { StarIcon } from '@heroicons/react/24/solid';
import Card from '../common/Card';

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Software Engineer',
    company: 'Google',
    image: '👩‍💻',
    rating: 5,
    text: 'ATSChecker helped me optimize my resume and I landed interviews at 3 FAANG companies. The AI suggestions were spot-on!',
  },
  {
    name: 'Michael Chen',
    role: 'Product Manager',
    company: 'Amazon',
    image: '👨‍💼',
    rating: 5,
    text: 'I was skeptical at first, but after using ATSChecker, my interview rate increased by 300%. Worth every penny!',
  },
  {
    name: 'Emily Rodriguez',
    role: 'Data Scientist',
    company: 'Microsoft',
    image: '👩‍🔬',
    rating: 5,
    text: 'The keyword optimization feature is incredible. My resume now gets past ATS filters that used to reject it.',
  },
  {
    name: 'David Park',
    role: 'UX Designer',
    company: 'Apple',
    image: '👨‍🎨',
    rating: 5,
    text: 'Clean interface, instant results, and actionable feedback. This tool is a game-changer for job seekers.',
  },
  {
    name: 'Jessica Williams',
    role: 'Marketing Manager',
    company: 'Meta',
    image: '👩‍💼',
    rating: 5,
    text: 'Finally got past the ATS black hole! The detailed scoring helped me understand exactly what to improve.',
  },
  {
    name: 'James Anderson',
    role: 'DevOps Engineer',
    company: 'Netflix',
    image: '👨‍💻',
    rating: 5,
    text: 'Best investment for my job search. The Pro plan paid for itself after my first offer!',
  },
];

const Testimonials: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Loved by Job Seekers
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Join thousands who have successfully optimized their resumes
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card hover>
                <div className="flex items-center mb-4">
                  <div className="text-4xl mr-4">{testimonial.image}</div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">
                      {testimonial.role} at {testimonial.company}
                    </p>
                  </div>
                </div>

                <div className="flex mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <StarIcon key={i} className="h-5 w-5 text-yellow-400" />
                  ))}
                </div>

                <p className="text-gray-700 italic">"{testimonial.text}"</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
