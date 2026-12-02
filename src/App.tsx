import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AcademyLanding } from './components/AcademyLanding';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ActivePage, Navbar } from './components/Navbar';
import { StudentDashboard } from './components/StudentDashboard';
import { auth, signInWithGoogle } from './firebase';
import { CourseId } from './types/academy';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedCourseId, setSelectedCourseId] = useState<CourseId>('dit-diploma');
  const [initialVerifyCertId, setInitialVerifyCertId] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Sync canonical URL, og:url, and dynamic page titles per applet-seo guidelines
  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    }
    const ogUrlMeta = document.querySelector('meta[property="og:url"]');
    if (ogUrlMeta) {
      ogUrlMeta.setAttribute('content', canonicalUrl);
    }

    document.title =
      activePage === 'dashboard'
        ? 'Student Portal | Ali Khan Skills Academy'
        : 'Ali Khan Skills Academy | DIT & CCTV Certification';
  }, [activePage]);

  // Handle shareable deep-link query params (?course=..., ?verify=..., ?portal=student)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const courseParam = params.get('course');
    const verifyParam = params.get('verify');
    const portalParam = params.get('portal');

    if (portalParam === 'student') {
      setActivePage('dashboard');
      return;
    }

    if (courseParam === 'dit-diploma' || courseParam === 'cctv-technician') {
      setSelectedCourseId(courseParam);
      window.setTimeout(() => {
        document.getElementById('enroll')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }

    if (verifyParam && verifyParam.trim().length >= 6) {
      setInitialVerifyCertId(verifyParam.trim().toUpperCase());
      window.setTimeout(() => {
        document.getElementById('verify')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, []);

  const handleNavigate = (page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'home') {
      if (sectionId) {
        window.setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSignInAndOpenDashboard = async () => {
    try {
      await signInWithGoogle();
      setActivePage('dashboard');
    } catch {
      // User closed popup or cancelled sign-in; remain on current page cleanly.
    }
  };

  const handleGoToEnroll = (courseId?: CourseId) => {
    if (courseId) {
      setSelectedCourseId(courseId);
    }
    handleNavigate('home', 'enroll');
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <Navbar
          activePage={activePage}
          user={user}
          onNavigate={handleNavigate}
          onSignIn={handleSignInAndOpenDashboard}
        />

        {!authReady ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="text-sm text-slate-500">Loading Ali Khan Skills Academy...</div>
          </div>
        ) : activePage === 'dashboard' ? (
          <div className="flex-1">
            <StudentDashboard user={user} onGoToEnroll={handleGoToEnroll} />
          </div>
        ) : (
          <main className="flex-1">
            <AcademyLanding
              user={user}
              selectedCourseId={selectedCourseId}
              initialVerifyCertId={initialVerifyCertId}
              onSelectCourse={setSelectedCourseId}
              onOpenDashboard={() => handleNavigate('dashboard')}
            />
          </main>
        )}
      </div>
    </ErrorBoundary>
  );
}
