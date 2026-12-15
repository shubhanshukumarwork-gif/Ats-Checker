import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
  };

  const handleSectionLink = (hash: string) => {
    setIsOpen(false);
    navigate(`/${hash}`);
  };

  return (
    <nav className="bg-[#faf8f5]/95 backdrop-blur-md fixed w-full z-50 border-b border-[#e6e0d4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="w-9 h-9 bg-[#0f6b56] rounded-xl flex items-center justify-center shadow-xs">
                <span className="text-white font-editorial font-bold text-lg">A</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold tracking-tight text-[#142822]">
                  ATSChecker
                </span>
                <span className="hidden sm:inline text-xs font-medium text-[#0f6b56]">
                  Resume Studio
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleSectionLink('#how-it-works')}
              className="text-[#4a5953] hover:text-[#142822] transition cursor-pointer"
            >
              How It Works
            </button>
            <Link to="/showcase" className="text-[#4a5953] hover:text-[#142822] transition">
              Top Resumes
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('#templates-overview')}
              className="text-[#4a5953] hover:text-[#142822] transition cursor-pointer"
            >
              10 Templates
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#faq')}
              className="text-[#4a5953] hover:text-[#142822] transition cursor-pointer"
            >
              FAQ
            </button>
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="bg-[#0f6b56] text-white px-4 py-2 rounded-xl hover:bg-[#0b5343] transition"
                >
                  Open Studio
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[#4a5953] hover:text-red-700 transition cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-[#4a5953] hover:text-[#142822] transition">
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#0f6b56] text-white px-5 py-2.5 rounded-xl hover:bg-[#0b5343] transition shadow-xs"
                >
                  Check Resume Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle navigation menu"
              className="text-[#142822] p-2"
            >
              {isOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-[#faf8f5] border-t border-[#e6e0d4]">
          <div className="px-4 pt-2 pb-4 space-y-1.5 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleSectionLink('#how-it-works')}
              className="block w-full text-left px-3 py-2 text-[#4a5953] hover:bg-[#efeae0] rounded-lg"
            >
              How It Works
            </button>
            <Link
              to="/showcase"
              className="block px-3 py-2 text-[#4a5953] hover:bg-[#efeae0] rounded-lg"
              onClick={() => setIsOpen(false)}
            >
              Top Resumes Showcase
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('#templates-overview')}
              className="block w-full text-left px-3 py-2 text-[#4a5953] hover:bg-[#efeae0] rounded-lg"
            >
              10 Templates
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#faq')}
              className="block w-full text-left px-3 py-2 text-[#4a5953] hover:bg-[#efeae0] rounded-lg"
            >
              FAQ
            </button>
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="block px-3 py-2 bg-[#0f6b56] text-white rounded-lg text-center"
                  onClick={() => setIsOpen(false)}
                >
                  Open Studio
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    void handleLogout();
                  }}
                  className="block w-full text-left px-3 py-2 text-[#4a5953] hover:bg-[#efeae0] rounded-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-3 py-2 text-[#4a5953] hover:bg-[#efeae0] rounded-lg"
                  onClick={() => setIsOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="block px-3 py-2 bg-[#0f6b56] text-white rounded-lg text-center"
                  onClick={() => setIsOpen(false)}
                >
                  Check Resume Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
