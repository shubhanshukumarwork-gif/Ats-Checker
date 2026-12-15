import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  DocumentMagnifyingGlassIcon,
  Squares2X2Icon,
  TrophyIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { name: 'Check Resume', path: '/dashboard', icon: DocumentMagnifyingGlassIcon },
  { name: 'Builder & 10 Templates', path: '/dashboard/builder', icon: Squares2X2Icon },
  { name: 'Top Resumes', path: '/showcase', icon: TrophyIcon },
  { name: 'History & Trends', path: '/dashboard/analytics', icon: ChartBarIcon },
  { name: 'Settings', path: '/dashboard/settings', icon: Cog6ToothIcon },
];

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const location = useLocation();
  const { user, logout, backendMode } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#142822]">
      {/* Studio Top Bar (replaces old admin sidebar for a clean editorial workspace) */}
      <header className="studio-bar bg-white/95 backdrop-blur-md border-b border-[#e6e0d4] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-3 flex-shrink-0">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-[#0f6b56] rounded-xl flex items-center justify-center">
                  <span className="text-white font-editorial font-bold text-base">A</span>
                </div>
                <span className="text-lg font-bold tracking-tight text-[#142822]">
                  ATSChecker
                </span>
              </Link>
              {backendMode === 'local' && (
                <span className="hidden lg:inline-block px-2.5 py-0.5 text-[11px] font-medium bg-[#f3efe7] text-[#4a5953] rounded-full border border-[#e6e0d4]">
                  Browser Studio
                </span>
              )}
            </div>

            {/* Desktop Workspace Navigation Pills */}
            <nav className="hidden md:flex items-center gap-1 bg-[#f3efe7] p-1 rounded-xl border border-[#e6e0d4] overflow-x-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path === '/dashboard/analytics' &&
                    location.pathname === '/dashboard/resumes');
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium whitespace-nowrap shrink-0 transition ${
                      isActive
                        ? 'bg-white text-[#142822] shadow-xs'
                        : 'text-[#4a5953] hover:text-[#142822]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-[#142822]">{user?.name}</p>
                <p className="text-[11px] text-[#0f6b56]">Free Studio Access</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#4a5953] hover:text-red-700 hover:bg-red-50 transition cursor-pointer"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Pill Bar */}
          <nav className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border ${
                    isActive
                      ? 'bg-[#0f6b56] text-white border-[#0f6b56]'
                      : 'bg-[#f3efe7] text-[#4a5953] border-[#e6e0d4]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Spacious Centered Studio Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
    </div>
  );
};

export default DashboardLayout;
