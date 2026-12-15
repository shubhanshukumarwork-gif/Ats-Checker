import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#142822] text-[#e6e0d4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2.5 mb-3">
              <div className="w-8 h-8 bg-[#0f6b56] rounded-xl flex items-center justify-center">
                <span className="text-white font-editorial font-bold text-lg">A</span>
              </div>
              <span className="text-lg font-bold text-white">ATSChecker Studio</span>
            </div>
            <p className="text-sm text-[#b7c2bc] max-w-md leading-relaxed">
              Free, transparent resume analysis, 10 ATS-safe templates, 1-click bullet fixes, and
              an opt-in showcase of verified 85%+ resumes.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Studio</h4>
            <ul className="space-y-2 text-sm text-[#b7c2bc]">
              <li>
                <Link to="/dashboard" className="hover:text-white transition">
                  Check Resume
                </Link>
              </li>
              <li>
                <Link to="/dashboard/builder" className="hover:text-white transition">
                  10 Templates Builder
                </Link>
              </li>
              <li>
                <Link to="/showcase" className="hover:text-white transition">
                  Top Resumes Showcase
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Learn</h4>
            <ul className="space-y-2 text-sm text-[#b7c2bc]">
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition">
                  How Scoring Works
                </Link>
              </li>
              <li>
                <Link to="/#templates-overview" className="hover:text-white transition">
                  Templates Gallery
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-white transition">
                  Privacy &amp; FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#254239] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-[#9aa8a1]">
          <p>&copy; {new Date().getFullYear()} ATSChecker Studio. Free for job seekers.</p>
          <p className="mt-2 sm:mt-0">
            Showcase examples use open-source &amp; opt-in PII-scrubbed submissions only.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
