import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { User } from 'firebase/auth';

export type ActivePage = 'home' | 'dashboard';

interface NavbarProps {
  activePage: ActivePage;
  user: User | null;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  onSignIn: () => void;
}

export function Navbar({ activePage, user, onNavigate, onSignIn }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (page: ActivePage, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home', 'top')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
        >
          Ali Khan Skills Academy
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleLink('home', 'programs')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Programs
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'certification')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Certification
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'verify')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Verify
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'enroll')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Enroll
          </button>
          <button
            type="button"
            onClick={() => handleLink('dashboard')}
            className={`transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${
              activePage === 'dashboard' ? 'text-blue-700 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Dashboard
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleLink('dashboard')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              Student Portal
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              Student Sign In
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 text-slate-700 hover:text-slate-900 rounded-lg border border-slate-200"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLink('home', 'programs')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            Programs
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'certification')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            Certification
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'verify')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            Verify
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'enroll')}
            className="block w-full text-left py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            Enroll
          </button>
          <button
            type="button"
            onClick={() => handleLink('dashboard')}
            className="block w-full text-left py-2.5 text-sm font-medium text-blue-700"
          >
            Dashboard
          </button>
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <button
                type="button"
                onClick={() => handleLink('dashboard')}
                className="w-full px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                Student Portal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
                className="w-full px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                Student Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
