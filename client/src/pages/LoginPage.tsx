import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(email, password);
      if (
        user.roles.some((r) =>
          ['SUPER_ADMIN', 'EVENT_ADMIN', 'REGISTRATION_MANAGER', 'ID_CARD_MANAGER'].includes(r)
        )
      ) {
        navigate('/admin');
      } else if (user.roles.includes('CHECK_IN_STAFF')) {
        navigate('/checkin');
      } else if (user.roles.includes('JUDGE')) {
        navigate('/judging');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-20 sm:px-6">
      <div className="lab-card-dark rounded-3xl p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6FF45] text-[#101114]">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-editorial text-2xl font-bold text-[#F1EEE5]">Sign In</h1>
            <p className="text-xs text-[#8E929B]">Participants, Staff, Judges &amp; Admins</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-[#8E929B]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#F1EEE5]/15 bg-[#101114] px-3.5 py-2.5 text-sm text-[#F1EEE5] focus:border-[#C6FF45] focus:outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block font-mono-tech text-[11px] uppercase text-[#8E929B]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#F1EEE5]/15 bg-[#101114] px-3.5 py-2.5 text-sm text-[#F1EEE5] focus:border-[#C6FF45] focus:outline-none"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#C6FF45] py-3 text-sm font-bold text-[#101114] hover:bg-[#d4ff70] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#8E929B]">
          New to The Innovation Lab?{' '}
          <Link to="/register" className="font-semibold text-[#C6FF45] hover:underline">
            Register Now
          </Link>
        </p>
      </div>
    </div>
  );
}
