import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  CreditCard,
  Minus,
  Plus,
  QrCode,
  X,
} from 'lucide-react';
import { Countdown } from '../components/Countdown';
import { HeroCountdown3D } from '../components/HeroCountdown3D';
import {
  BarcodeScannerSeam,
  CampusRadarTransition,
  ConferenceMarquee,
  CyberCircuitBridge,
  DiagonalSlantCut,
  IvoryToObsidianTransition,
  OrbitalPartnerHalo,
  PrismChevronDivider,
  TerminalCommandSeam,
  WaveHorizonTransition,
} from '../components/SectionTransitions';
import { SponsorItem, SponsorShowcase } from '../components/SponsorShowcase';
import { VenueSection } from '../components/VenueSection';
import { useEvent } from '../context/EventContext';
import { apiFetch } from '../lib/api';

interface ProblemItem {
  id: string;
  code: string;
  title: string;
  difficulty: string;
  description: string;
  requirements: string;
  expectedOutcomes: string;
  submissionReqs: string | null;
  track: { id: string; name: string; slug: string };
}

interface ScheduleItem {
  id: string;
  title: string;
  phase: string;
  startTime: string;
  venue: string | null;
}

interface CoordinatorItem {
  id: string;
  name: string;
  role: string;
  department: string | null;
  designation: string | null;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

function cleanDisplayValue(val: string | undefined | null, fallback = 'Details announced soon') {
  if (!val || val.startsWith('[')) return fallback;
  return val;
}

export function HomePage() {
  const { config, tracks, stats } = useEvent();
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<ProblemItem | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);
  const [coordinators, setCoordinators] = useState<CoordinatorItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ problems: ProblemItem[] }>('/api/public/problems')
      .then((r) => setProblems(r.problems.slice(0, 3)))
      .catch(() => {});
    apiFetch<{ schedule: ScheduleItem[] }>('/api/public/schedule')
      .then((r) => setSchedule(r.schedule))
      .catch(() => {});
    apiFetch<{ sponsors: SponsorItem[] }>('/api/public/sponsors')
      .then((r) => setSponsors(r.sponsors))
      .catch(() => {});
    apiFetch<{ coordinators: CoordinatorItem[] }>('/api/public/coordinators')
      .then((r) => setCoordinators(r.coordinators))
      .catch(() => {});
    apiFetch<{ faqs: FaqItem[] }>('/api/public/faqs')
      .then((r) => setFaqs(r.faqs))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProblem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCopyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const topPrize = cleanDisplayValue(config?.prizesJson?.[0]?.amount);

  return (
    <div className="w-full overflow-x-hidden">
      {/* SECTION 1: HERO (#171717 CHARCOAL + LUMINOUS LEMON WAVE) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#171717] zo-grid-dark pt-12 pb-16 sm:pt-18 sm:pb-22">
        {/* Flowing luminous Lemon (#FFF21A) abstract studio wave */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 right-[-6%] h-[420px] w-[520px] rounded-full bg-[#FFF21A]/[0.09] blur-[110px]" />
          <svg
            viewBox="0 0 1440 520"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-[340px] w-full opacity-80 sm:h-[420px]"
          >
            <defs>
              <linearGradient id="lemonWaveGrad" x1="0%" y1="50%" x2="100%" y2="20%">
                <stop offset="0%" stopColor="#FFF21A" stopOpacity="0" />
                <stop offset="45%" stopColor="#FFF21A" stopOpacity="0.16" />
                <stop offset="80%" stopColor="#FFF21A" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#FFF21A" stopOpacity="0.06" />
              </linearGradient>
            </defs>
            <path
              d="M0,410 C280,460 540,260 860,310 C1120,350 1280,150 1440,180 L1440,520 L0,520 Z"
              fill="url(#lemonWaveGrad)"
            />
            <path
              d="M0,410 C280,460 540,260 860,310 C1120,350 1280,150 1440,180"
              fill="none"
              stroke="#FFF21A"
              strokeWidth="1.5"
              strokeOpacity="0.45"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="min-w-0 lg:col-span-7"
            >
              <div className="inline-flex max-w-full flex-wrap items-center gap-2.5 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#A6ABB1]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFF21A]" />
                <span>National Level Hackathon</span>
                <span className="text-[#292D32]">/</span>
                <span className="text-[#F5F3EC]">Kuppam Engineering College • CSE (AI &amp; ML)</span>
              </div>

              <h1 className="mt-6 font-display text-[clamp(2.35rem,5.4vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#F5F3EC]">
                ZERO-ONE
                <span className="mt-2 block font-normal text-[#A6ABB1]">
                  BEYOND THE <span className="text-[#FFF21A]">BINARY.</span>
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A6ABB1] sm:text-lg">
                The future is computed. Join student engineers and AI researchers at{' '}
                <span className="text-[#F5F3EC]">Kuppam Engineering College</span> to architect intelligent systems and ship production software inside <span className="text-[#F5F3EC]">AK BLOCK</span>.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#FFF21A] px-7 py-3.5 text-sm font-semibold text-[#171717] shadow-[0_14px_34px_-10px_rgba(255,242,26,0.5)] transition hover:-translate-y-0.5 hover:bg-[#FFF666]"
                >
                  <span>Register Now</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/tracks"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-[#F5F3EC] backdrop-blur-md transition hover:border-[#FFF21A]/50 hover:bg-white/[0.06]"
                >
                  <Compass className="h-4 w-4 text-[#FFF21A]" />
                  <span>Explore Tracks</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="min-w-0 lg:col-span-5"
            >
              <HeroCountdown3D />
            </motion.div>
          </div>

          {/* BELOW HERO: CLEAN ARCHITECTURAL EVENT INFORMATION STRIP */}
          <div className="mt-14 grid gap-6 border-t border-white/12 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="min-w-0">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A6ABB1]">
                Event Dates
              </div>
              <div className="mt-2 font-display text-sm font-medium text-[#F5F3EC]">
                January 27 – 28, 2027
              </div>
            </div>

            <div className="min-w-0 lg:border-l lg:border-white/10 lg:pl-6">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A6ABB1]">
                Countdown to Jan 28
              </div>
              <div className="mt-2">
                <Countdown targetDate="2027-01-28T09:00:00+05:30" />
              </div>
            </div>

            <div className="min-w-0 lg:border-l lg:border-white/10 lg:pl-6">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A6ABB1]">
                Venue
              </div>
              <div className="mt-2 font-display text-sm font-medium text-[#F5F3EC]">
                AK BLOCK • Kuppam Engineering College
              </div>
            </div>

            <div className="min-w-0 lg:border-l lg:border-white/10 lg:pl-6">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#A6ABB1]">
                Prize Pool
              </div>
              <div className="mt-2 font-display text-sm font-medium text-[#FFF21A]">
                {topPrize}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOP SEAM: KINETIC CONFERENCE TICKER */}
      <ConferenceMarquee />

      {/* SECTION 2: EVENT OVERVIEW (#F5F3EC WARM WHITE — OVERSIZED EDITORIAL STATS) */}
      <section className="border-b border-[#171717]/10 bg-[#F5F3EC] py-20 text-[#171717] zo-grid-ivory sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-7xl px-4 sm:px-6"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#596BFF]">
                01 / Event Overview
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.025em] sm:text-5xl">
                Built for systems thinkers, AI researchers, and fearless builders.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-[#292D32]/80">
                ZERO-ONE combines the rigor of a national technical symposium with the velocity of a modern product lab—complete with automated digital credentials, QR venue check-in, and structured jury evaluation.
              </p>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-2 divide-y divide-[#171717]/12 border-y border-[#171717]/12 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {[
              { label: 'Innovation Tracks', value: stats?.totalTracks ?? tracks.length ?? 12 },
              { label: 'Official Challenges', value: problems.length },
              { label: 'Registered Builders', value: stats?.totalParticipants ?? 0 },
              { label: 'Active Teams', value: stats?.totalTeams ?? 0 },
            ].map((stat, idx) => (
              <div key={stat.label} className="px-4 py-8 sm:px-6">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#292D32]/70">
                  0{idx + 1} / {stat.label}
                </div>
                <div className="mt-4 font-display text-5xl font-semibold tracking-[-0.03em] text-[#171717] sm:text-6xl">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* BOTTOM SEAM: ARCHITECTURAL STEPPED TRANSITION */}
      <IvoryToObsidianTransition />

      {/* SECTION 3: WHY PARTICIPATE (#171717 — ASYMMETRIC SPLIT LIST, NO CARDS) */}
      <section className="border-b border-white/10 bg-[#171717] py-20 text-[#F5F3EC] sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
              02 / Why Participate
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
              The Future Is Computed.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A6ABB1] sm:text-base">
              Five pillars engineered to push student teams from raw prototypes to verifiable, deployment-ready software.
            </p>
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10 lg:col-span-7">
            {[
              {
                title: 'Architectural Mentorship',
                desc: 'Direct reviews from AI/ML faculty and industry practitioners throughout the build window.',
              },
              {
                title: 'National Engineering Network',
                desc: 'Collaborate with top student builders across institutions in Andhra Pradesh and nationwide.',
              },
              {
                title: 'Applied AI Challenges',
                desc: 'Solve real-world problem statements spanning LLMs, Computer Vision, and Cybersecurity.',
              },
              {
                title: 'Merit Awards & Recognition',
                desc: 'Compete for top prizes, special innovation awards, sponsor awards, and verified certificates.',
              },
              {
                title: 'Production-First Evaluation',
                desc: 'Ship working codebases with GitHub repositories, live demos, and rubric-based jury scoring.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="group flex flex-col justify-between gap-2 px-2 py-6 transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-baseline sm:gap-8"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono-tech text-xs text-[#A6ABB1] transition-colors group-hover:text-[#FFF21A]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-lg font-medium text-[#F5F3EC] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#FFF21A]">
                    {item.title}
                  </h3>
                </div>
                <div className="flex items-center justify-between gap-4 sm:max-w-md">
                  <p className="text-sm text-[#A6ABB1] transition-colors group-hover:text-[#F5F3EC]/90">
                    {item.desc}
                  </p>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FFF21A] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CyberCircuitBridge />

      {/* SECTION 4: EXACTLY THREE OFFICIAL PROBLEM STATEMENTS (#1F1F1F) */}
      <section className="border-b border-white/10 bg-[#1F1F1F] py-20 text-[#F5F3EC] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
            04 / Official Challenges
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Three Published Problem Statements
          </h2>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {problems.map((p, idx) => (
              <div
                key={p.id}
                className="flex flex-col justify-between border-t-2 border-[#FFF21A] bg-[#171717] p-7"
              >
                <div>
                  <div className="flex items-center justify-between font-mono-tech text-xs">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(p.code)}
                      title="Copy Problem ID"
                      className="inline-flex items-center gap-1.5 text-[#FFF21A] hover:underline cursor-pointer"
                    >
                      <span>{p.code}</span>
                      {copiedCode === p.code ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-70" />
                      )}
                    </button>
                    <span className="text-[#A6ABB1]">{p.difficulty}</span>
                  </div>
                  <div className="mt-4 font-mono-tech text-[11px] uppercase tracking-wider text-[#596BFF]">
                    0{idx + 1} / {p.track.name}
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-[#F5F3EC]">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A6ABB1]">{p.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProblem(p)}
                  className="mt-8 inline-flex items-center justify-between border-t border-white/10 pt-4 font-mono-tech text-xs font-medium text-[#F5F3EC] transition hover:text-[#FFF21A]"
                >
                  <span>View Specification</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WaveHorizonTransition />

      {/* SECTION 6: TIMELINE (#F5F3EC WARM WHITE — HORIZONTAL RAIL ON DESKTOP) */}
      <section className="border-b border-[#171717]/10 bg-[#F5F3EC] py-20 text-[#171717] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#596BFF]">
                05 / Execution Roadmap
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
                Event Timeline
              </h2>
            </div>
            <Link to="/schedule" className="font-mono-tech text-xs font-semibold text-[#171717] hover:text-[#596BFF]">
              FULL SCHEDULE →
            </Link>
          </div>

          <div className="mt-12 grid gap-8 border-t border-[#171717]/15 pt-8 md:grid-cols-3 lg:grid-cols-5">
            {schedule.slice(0, 5).map((item, idx) => (
              <div key={item.id} className="relative">
                <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#596BFF]">
                  0{idx + 1} / {item.phase}
                </div>
                <h3 className="mt-2.5 font-display text-base font-semibold text-[#171717]">
                  {item.title}
                </h3>
                <div className="mt-2 font-mono-tech text-xs text-[#292D32]/70">
                  {new Date(item.startTime).toLocaleDateString('en-IN', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PrismChevronDivider />

      {/* SECTION 7: PRIZE POOL (#171717 — EDITORIAL AWARD ROWS) */}
      <section className="border-b border-white/10 bg-[#171717] py-20 text-[#F5F3EC] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
                06 / Awards &amp; Recognition
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
                Prize Pool
              </h2>
            </div>
            <Link to="/prizes" className="font-mono-tech text-xs text-[#A6ABB1] hover:text-[#FFF21A]">
              VIEW ALL AWARDS →
            </Link>
          </div>

          <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {(config?.prizesJson || []).map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="group grid items-center gap-4 px-2 py-7 transition-colors hover:bg-white/[0.025] sm:grid-cols-12"
              >
                <div className="flex items-center gap-3 font-mono-tech text-xs uppercase tracking-widest text-[#A6ABB1] transition-colors group-hover:text-[#FFF21A] sm:col-span-3">
                  <span>0{i + 1}</span>
                  <span>/</span>
                  <span>{p.rank}</span>
                </div>
                <div className="font-display text-2xl font-semibold text-[#F5F3EC] transition-transform duration-200 group-hover:translate-x-1 sm:col-span-4 sm:text-3xl">
                  {cleanDisplayValue(p.amount)}
                </div>
                <div className="flex items-center justify-between gap-4 text-sm text-[#A6ABB1] sm:col-span-5">
                  <span className="transition-colors group-hover:text-[#F5F3EC]/90">{p.perks}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FFF21A] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <BarcodeScannerSeam />

      {/* SECTION 8: DIGITAL IDENTITY (#F5F3EC WARM WHITE) */}
      <section className="border-b border-[#171717]/10 bg-[#F5F3EC] py-20 text-[#171717] sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#596BFF]">
              07 / Automated Credentials
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
              ZERO-ONE Digital ID &amp; QR Passes
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#292D32]/80">
              Every verified and approved participant receives a unique Participant ID, a print-ready PDF &amp; PNG Digital ID Card, and a Team Identity Pass backed by HMAC-signed QR verification at AK BLOCK.
            </p>
            <div className="mt-7">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#171717] px-6 py-3.5 text-sm font-semibold text-[#F5F3EC] transition hover:bg-[#292D32]"
              >
                <span>Register for Your Pass</span>
                <ArrowUpRight className="h-4 w-4 text-[#FFF21A]" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#171717] p-7 text-[#F5F3EC] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/12 pb-4">
                <div>
                  <div className="font-mono-tech text-[10px] tracking-widest text-[#FFF21A]">
                    ZERO-ONE HACKATHON • KEC CSE (AI &amp; ML)
                  </div>
                  <div className="mt-1 font-display text-lg font-semibold">BEYOND THE BINARY.</div>
                </div>
                <CreditCard className="h-5 w-5 text-[#A6ABB1]" />
              </div>
              <div className="mt-6 flex items-center justify-between gap-4">
                <div>
                  <div className="font-mono-tech text-[10px] uppercase text-[#A6ABB1]">
                    Participant ID
                  </div>
                  <div className="mt-1 font-mono-tech text-xl font-semibold text-[#F5F3EC]">
                    {config?.idPrefix || 'KEC26'}-P-000001
                  </div>
                  <div className="mt-2 inline-block rounded bg-[#292D32] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#FFF21A]">
                    AK BLOCK • VERIFIED
                  </div>
                </div>
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#F5F3EC] text-[#171717]">
                  <QrCode className="h-12 w-12" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CampusRadarTransition />

      {/* SECTION 9: VENUE — AK BLOCK */}
      <VenueSection />

      <OrbitalPartnerHalo />

      {/* SECTION 10: SPONSORS — 4 OFFICIAL TIERS (#1F1F1F) */}
      <section className="border-b border-white/10 bg-[#1F1F1F] py-20 text-[#F5F3EC] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
                08 / Official Sponsorship Tiers
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
                Partners &amp; Sponsors
              </h2>
            </div>
            <Link to="/sponsors" className="font-mono-tech text-xs text-[#A6ABB1] hover:text-[#FFF21A]">
              VIEW ALL TIERS →
            </Link>
          </div>
          <div className="mt-12">
            <SponsorShowcase sponsors={sponsors} />
          </div>
        </div>
      </section>

      <DiagonalSlantCut />

      {/* SECTION 11: ORGANIZING COMMITTEE (#F5F3EC WARM WHITE) */}
      <section className="border-b border-[#171717]/10 bg-[#F5F3EC] py-20 text-[#171717]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#596BFF]">
                09 / Leadership
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em]">
                Organizing Committee
              </h2>
            </div>
            <Link to="/committee" className="font-mono-tech text-xs font-semibold text-[#171717] hover:text-[#596BFF]">
              VIEW ALL →
            </Link>
          </div>
          {coordinators.length === 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { role: 'Principal', dept: 'Kuppam Engineering College' },
                { role: 'Head of Department', dept: 'CSE (AI & ML)' },
                { role: 'Faculty Coordinators', dept: 'Department Organizing Committee' },
                { role: 'Student Organizers', dept: 'ZERO-ONE Core Team' },
              ].map((slot) => (
                <div key={slot.role} className="zo-card-ivory rounded-2xl p-6">
                  <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#596BFF]">
                    {slot.role}
                  </div>
                  <div className="mt-2 font-display text-base font-semibold text-[#171717]">
                    Details announced soon
                  </div>
                  <div className="mt-1 text-xs text-[#292D32]/70">{slot.dept}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {coordinators.slice(0, 4).map((c) => (
                <div key={c.id} className="zo-card-ivory rounded-2xl p-6">
                  <div className="font-mono-tech text-[10px] font-semibold uppercase text-[#596BFF]">
                    {c.role}
                  </div>
                  <div className="mt-2 font-display text-lg font-semibold">{c.name}</div>
                  {c.designation && <div className="text-xs text-[#292D32]/70">{c.designation}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <TerminalCommandSeam />

      {/* SECTION 12: FAQ (#171717 — MINIMAL HAIRLINE ACCORDION) */}
      <section className="bg-[#171717] py-20 text-[#F5F3EC] sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FFF21A]">
            10 / Knowledge Base
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {faqs.map((f) => {
              const isOpen = openFaqId === f.id;
              return (
                <div key={f.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : f.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-display text-base font-medium text-[#F5F3EC] sm:text-lg">
                      {f.question}
                    </span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-[#FFF21A]" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-[#A6ABB1]" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-relaxed text-[#A6ABB1]">
                      {f.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROBLEM DETAILS MODAL */}
      {selectedProblem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSelectedProblem(null)}
        >
          <div
            className="glass-elevated max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono-tech text-xs font-semibold text-[#FFF21A]">
                  {selectedProblem.code} • {selectedProblem.track.name} • {selectedProblem.difficulty}
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#F5F3EC]">
                  {selectedProblem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProblem(null)}
                className="rounded-xl border border-white/15 p-2 text-[#A6ABB1] hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-sm text-[#A6ABB1]">
              <div>
                <div className="font-semibold text-[#F5F3EC]">Description</div>
                <p className="mt-1 leading-relaxed">{selectedProblem.description}</p>
              </div>
              <div>
                <div className="font-semibold text-[#F5F3EC]">Requirements</div>
                <p className="mt-1 leading-relaxed">{selectedProblem.requirements}</p>
              </div>
              <div>
                <div className="font-semibold text-[#F5F3EC]">Expected Outcome</div>
                <p className="mt-1 leading-relaxed">{selectedProblem.expectedOutcomes}</p>
              </div>
              {selectedProblem.submissionReqs && (
                <div>
                  <div className="font-semibold text-[#F5F3EC]">Submission Deliverables</div>
                  <p className="mt-1 leading-relaxed">{selectedProblem.submissionReqs}</p>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
              <Link
                to="/register"
                className="rounded-xl bg-[#F5F3EC] px-5 py-2.5 text-xs font-semibold text-[#171717] hover:bg-[#FFF21A]"
              >
                Register &amp; Solve This Challenge
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
