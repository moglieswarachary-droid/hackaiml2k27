import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, Moon, Sun, UserCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ZeroOneLogo } from './ZeroOneLogo';

const publicLinks = [
  { to: '/about', label: 'About' },
  { to: '/tracks', label: 'Tracks' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/prizes', label: 'Prizes' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/committee', label: 'Committee' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-5 py-3.5 transition-all duration-300 sm:px-7 ${
          scrolled
            ? 'border border-white/12 bg-[#997E67]/85 backdrop-blur-xl shadow-[0_16px_40px_-18px_rgba(0,0,0,0.85)]'
            : 'border border-white/8 bg-[#856C57]/50 backdrop-blur-md'
        }`}
      >
        <Link to="/" aria-label="ZERO-ONE Hackathon Home" className="shrink-0">
          <ZeroOneLogo light={theme === 'light'} />
        </Link>

        <nav className="hidden items-center gap-5 xl:gap-7 lg:flex" aria-label="Main navigation">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative whitespace-nowrap py-1 text-[13px] font-medium tracking-wide transition-colors ${
                  isActive ? 'text-[#F5F3EC]' : 'text-[#A6ABB1] hover:text-[#F5F3EC]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C6FF45]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F5F3EC] transition hover:border-[#C6FF45] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#C6FF45]" /> : <Moon className="h-4 w-4" />}
          </button>

          {user?.participantId && (
            <Link
              to="/dashboard"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-[13px] font-medium text-[#F5F3EC] transition hover:border-[#C6FF45]/50"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#C6FF45]" />
              <span>Dashboard</span>
            </Link>
          )}

          <Link
            to="/register"
            className="inline-flex whitespace-nowrap items-center gap-2 rounded-xl bg-[#F5F3EC] px-4 py-2.5 text-[13px] font-semibold text-[#0B0D0F] transition hover:bg-[#C6FF45]"
          >
            <span>Register Now</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F5F3EC] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#C6FF45]" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-[#F5F3EC]"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Razor-thin #C6FF45 scroll-progress indicator */}
      <div className="mx-auto mt-1 max-w-7xl px-3">
        <motion.div
          style={{ scaleX, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full rounded-full bg-[#C6FF45]"
        />
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/12 bg-[#997E67]/95 p-5 backdrop-blur-xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {publicLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-white/10 text-[#C6FF45]' : 'text-[#F5F3EC] hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            {user?.participantId && (
              <Link
                to="/dashboard"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-sm font-medium text-[#F5F3EC]"
              >
                Participant Dashboard
              </Link>
            )}
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-[#F5F3EC] py-3 text-center text-sm font-semibold text-[#0B0D0F]"
            >
              Register Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
