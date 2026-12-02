import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PageSkeleton } from './components/PageSkeleton';
import { RoboChatbot } from './components/RoboChatbot';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EventProvider } from './context/EventContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ProblemsPage } from './pages/ProblemsPage';
import {
  CommitteePage,
  ContactPage,
  FaqPage,
  PrizesPage,
  SchedulePage,
  SponsorsPage,
  VerifyEmailPage,
} from './pages/PublicInfoPages';
import { RegisterPage } from './pages/RegisterPage';
import { TrackDetailPage } from './pages/TrackDetailPage';
import { TracksPage } from './pages/TracksPage';
import { VerifyPage } from './pages/VerifyPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const CheckInPage = lazy(() =>
  import('./pages/CheckInPage').then((m) => ({ default: m.CheckInPage }))
);
const JudgingPage = lazy(() =>
  import('./pages/JudgingPage').then((m) => ({ default: m.JudgingPage }))
);

function GlobalShortcuts() {
  const navigate = useNavigate();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);
  return null;
}

function AdminGate({ children }: { children: React.ReactNode }) {
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const adminRoles = ['SUPER_ADMIN', 'EVENT_ADMIN', 'REGISTRATION_MANAGER', 'ID_CARD_MANAGER'];
  const isAdmin = user?.roles.some((r) => adminRoles.includes(r));

  if (loading) {
    return <PageSkeleton />;
  }

  if (!user || !isAdmin) {
    const handleAdminLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setSubmitting(true);
      try {
        const logged = await login(email, password);
        if (!logged.roles.some((r) => adminRoles.includes(r))) {
          setError('This account does not have Administrator privileges.');
        }
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
        <div className="glass-elevated rounded-3xl p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6FF45] text-[#0B0D0F]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#C6FF45]">
                ZERO-ONE // RESTRICTED
              </div>
              <h1 className="font-display text-xl font-semibold text-[#F5F3EC]">
                Admin Control Access
              </h1>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-[#A6ABB1]">
                Admin User ID / Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kec-hackathon.local"
                className="w-full rounded-xl border border-white/12 bg-[#E2A35B] px-3.5 py-2.5 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-[#A6ABB1]">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/12 bg-[#E2A35B] px-3.5 py-2.5 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#F5F3EC] py-3 text-sm font-semibold text-[#0B0D0F] transition hover:bg-[#C6FF45] disabled:opacity-50"
            >
              {submitting ? 'Authenticating...' : 'Enter Control Centre'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: string[];
}) {
  const { user, loading } = useAuth();
  if (loading) {
    return <PageSkeleton />;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !user.roles.includes('SUPER_ADMIN')) {
    const allowed = roles.some((r) => user.roles.includes(r));
    if (!allowed) return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <EventProvider>
          <GlobalShortcuts />
          <div className="flex min-h-screen flex-col bg-[#E2A35B] text-[#F5F3EC]">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/tracks" element={<TracksPage />} />
                  <Route path="/tracks/:slug" element={<TrackDetailPage />} />
                  <Route path="/problems" element={<ProblemsPage />} />
                  <Route path="/schedule" element={<SchedulePage />} />
                  <Route path="/prizes" element={<PrizesPage />} />
                  <Route path="/sponsors" element={<SponsorsPage />} />
                  <Route path="/committee" element={<CommitteePage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  <Route path="/verify/:token" element={<VerifyPage />} />

                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute roles={['PARTICIPANT']}>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <AdminGate>
                        <AdminPage />
                      </AdminGate>
                    }
                  />
                  <Route
                    path="/checkin"
                    element={
                      <ProtectedRoute roles={['CHECK_IN_STAFF', 'EVENT_ADMIN', 'SUPER_ADMIN']}>
                        <CheckInPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/judging"
                    element={
                      <ProtectedRoute roles={['JUDGE', 'SUPER_ADMIN']}>
                        <JudgingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <div className="mx-auto max-w-lg px-4 py-24 text-center">
                        <h1 className="font-display text-4xl font-bold text-white">404</h1>
                        <p className="mt-2 text-sm text-[#A6ABB1]">Page not found.</p>
                      </div>
                    }
                  />
                </Routes>
              </Suspense>
            </main>
          <Footer />
          <RoboChatbot />
        </div>
        </EventProvider>
      </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
