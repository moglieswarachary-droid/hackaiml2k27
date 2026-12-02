import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Mail,
  MapPin,
  Navigation,
  Search,
  Send,
  Users,
} from 'lucide-react';
import { SponsorItem, SponsorShowcase } from '../components/SponsorShowcase';
import { AK_BLOCK_MAPS_URL } from '../components/VenueSection';
import { useEvent } from '../context/EventContext';
import { apiFetch } from '../lib/api';

export function SchedulePage() {
  const [items, setItems] = useState<
    Array<{
      id: string;
      title: string;
      phase: string;
      description: string | null;
      startTime: string;
      venue: string | null;
    }>
  >([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ schedule: typeof items }>('/api/public/schedule')
      .then((r) => setItems(r.schedule))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // Execution Timeline
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">Event Schedule</h1>
      <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
        {items.map((item, idx) => {
          const isOpen = expandedId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : item.id)}
                className="flex w-full flex-col justify-between gap-4 py-6 text-left sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-mono-tech text-[11px] font-semibold text-[#596BFF]">
                    0{idx + 1} // {item.phase}
                  </span>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#F5F3EC]">
                    {item.title}
                  </h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-left font-mono-tech text-xs text-[#A6ABB1] sm:text-right">
                    <div className="flex items-center gap-1.5 text-[#C6FF45] sm:justify-end">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(item.startTime).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                    {item.venue && <div className="mt-1">{item.venue}</div>}
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#C6FF45] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>
              {isOpen && item.description && (
                <div className="pb-6 text-sm text-[#A6ABB1]">
                  {item.description}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrizesPage() {
  const { config } = useEvent();
  const [winnersData, setWinnersData] = useState<{
    published: boolean;
    winners: Array<{
      id: string;
      title: string;
      team: { name: string; collegeName: string; teamId?: { code: string } | null };
      track: { name: string };
    }>;
  }>({ published: false, winners: [] });

  useEffect(() => {
    apiFetch<typeof winnersData>('/api/public/winners')
      .then(setWinnersData)
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // Awards &amp; Recognition
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">Prize Pool</h1>
      <p className="mt-3 text-sm text-[#A6ABB1]">
        First, second, third, special innovation, and sponsor awards configured by the organizing committee.
      </p>

          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {(config?.prizesJson || []).map((p, idx) => (
              <div key={idx} className="grid items-center gap-4 py-7 sm:grid-cols-12">
                <div className="font-mono-tech text-xs uppercase tracking-widest text-[#A6ABB1] sm:col-span-3">
                  {p.rank}
                </div>
                <div className="font-display text-2xl font-semibold text-[#F5F3EC] sm:col-span-4 sm:text-3xl">
                  {p.amount && !p.amount.startsWith('[') ? p.amount : 'Details announced soon'}
                </div>
                <div className="text-sm text-[#A6ABB1] sm:col-span-5">{p.perks}</div>
              </div>
            ))}
          </div>

      {winnersData.published && winnersData.winners.length > 0 && (
        <div className="mt-14">
          <h2 className="font-editorial text-2xl font-bold text-[#F5F3EC]">Published Winners</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {winnersData.winners.map((w) => (
              <div key={w.id} className="glass-elevated rounded-2xl border-[#C6FF45]/40 p-5">
                <div className="font-mono-tech text-xs text-[#C6FF45]">
                  {w.track.name} • {w.team.teamId?.code}
                </div>
                <div className="mt-1 font-editorial text-xl font-bold text-[#F5F3EC]">{w.team.name}</div>
                <div className="mt-1 text-sm text-[#A6ABB1]">{w.title}</div>
                <div className="mt-1 text-xs text-[#A6ABB1]">{w.team.collegeName}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SponsorsPage() {
  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);

  useEffect(() => {
    apiFetch<{ sponsors: SponsorItem[] }>('/api/public/sponsors')
      .then((r) => setSponsors(r.sponsors))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // Official Sponsorship Tiers
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">
        Sponsors &amp; Partners
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[#A6ABB1]">
        Partner with ZERO-ONE HACKATHON across Gold, Silver, Bronze, and Associate tiers. Logos and partner details are managed from the Admin Control Centre.
      </p>
      <div className="mt-12">
        <SponsorShowcase sponsors={sponsors} />
      </div>
    </div>
  );
}

export function CommitteePage() {
  const [coordinators, setCoordinators] = useState<
    Array<{
      id: string;
      name: string;
      role: string;
      department: string | null;
      designation: string | null;
      email: string | null;
    }>
  >([]);

  useEffect(() => {
    apiFetch<{ coordinators: typeof coordinators }>('/api/public/coordinators')
      .then((r) => setCoordinators(r.coordinators))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#596BFF]">
        ZERO-ONE // Leadership &amp; Coordinators
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">
        Organizing Committee
      </h1>
      {coordinators.length === 0 ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { role: 'Principal', dept: 'Kuppam Engineering College' },
            { role: 'Head of Department', dept: 'CSE (AI & ML)' },
            { role: 'Faculty Coordinators', dept: 'Department Organizing Committee' },
            { role: 'Student Organizers', dept: 'ZERO-ONE Core Team' },
          ].map((slot) => (
            <div key={slot.role} className="glass-frosted rounded-2xl p-6">
              <Users className="h-5 w-5 text-[#C6FF45]" />
              <div className="mt-3 font-mono-tech text-xs font-bold text-[#596BFF]">
                {slot.role}
              </div>
              <div className="mt-1 font-display text-base font-semibold text-[#F5F3EC]">
                Details announced soon
              </div>
              <div className="mt-1 text-xs text-[#A6ABB1]">{slot.dept}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {coordinators.map((c) => (
            <div key={c.id} className="glass-frosted rounded-2xl p-6">
              <Users className="h-5 w-5 text-[#C6FF45]" />
              <div className="mt-3 font-mono-tech text-xs font-bold text-[#596BFF]">{c.role}</div>
              <h2 className="mt-1 font-editorial text-lg font-bold text-[#F5F3EC]">{c.name}</h2>
              {c.designation && <div className="text-xs text-[#F5F3EC]/80">{c.designation}</div>}
              {c.department && <div className="mt-1 text-xs text-[#A6ABB1]">{c.department}</div>}
              {c.email && <div className="mt-2 font-mono-tech text-[11px] text-[#C6FF45]">{c.email}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FaqPage() {
  const [faqs, setFaqs] = useState<
    Array<{ id: string; question: string; answer: string; category: string }>
  >([]);
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ faqs: typeof faqs }>('/api/public/faqs')
      .then((r) => setFaqs(r.faqs))
      .catch(() => {});
  }, []);

  const filtered = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(q.toLowerCase()) ||
      f.answer.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // FAQ
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">
        Frequently Asked Questions
      </h1>
      <div className="relative mt-6">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#A6ABB1]" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search questions..."
          className="w-full rounded-xl border border-white/12 bg-[#D19149] py-2.5 pl-10 pr-4 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
        />
      </div>
      <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {filtered.map((f) => {
          const isOpen = openId === f.id;
          return (
            <div key={f.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : f.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="font-display text-base font-medium text-[#F5F3EC]">
                  {f.question}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#C6FF45] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="pb-5 text-sm text-[#A6ABB1]">
                  {f.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { config } = useEvent();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    try {
      await apiFetch('/api/public/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setStatus('Your enquiry has been recorded. Our organizing team will respond shortly.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // Support &amp; Venue
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">
        Contact &amp; Directions
      </h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="glass-frosted space-y-4 rounded-2xl p-6 text-sm text-[#A6ABB1]">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C6FF45]" />
              <div>
                <div className="font-semibold text-[#F5F3EC]">Official Venue — AK BLOCK</div>
                <div>Kuppam Engineering College, Kuppam, Andhra Pradesh, India</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#596BFF]" />
              <div>
                <div className="font-semibold text-[#F5F3EC]">Department Contact</div>
                <div>CSE (Artificial Intelligence &amp; Machine Learning)</div>
                <div className="font-mono-tech text-xs text-[#C6FF45]">
                  {config?.officialEmail && !config.officialEmail.startsWith('[')
                    ? config.officialEmail
                    : 'Details announced soon'}
                </div>
              </div>
            </div>
            <a
              href={AK_BLOCK_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C6FF45] px-4 py-2.5 text-xs font-bold text-[#0B0D0F] hover:bg-[#d4ff70]"
            >
              <Navigation className="h-4 w-4" />
              Directions to AK BLOCK
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-elevated space-y-4 rounded-2xl p-6">
          <h2 className="font-editorial text-xl font-bold text-[#F5F3EC]">Send an Enquiry</h2>
          {status && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              {status}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </div>
          )}
          <input
            required
            placeholder="Your Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-white/12 bg-[#0B0D0F] px-3.5 py-2.5 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
          />
          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-white/12 bg-[#0B0D0F] px-3.5 py-2.5 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
          />
          <input
            required
            placeholder="Subject"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded-xl border border-white/12 bg-[#0B0D0F] px-3.5 py-2.5 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
          />
          <textarea
            required
            rows={4}
            placeholder="How can we help?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl border border-white/12 bg-[#0B0D0F] px-3.5 py-2.5 text-sm text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#C6FF45] px-5 py-2.5 text-sm font-bold text-[#0B0D0F] hover:bg-[#d4ff70]"
          >
            <Send className="h-4 w-4" /> Submit Enquiry
          </button>
        </form>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [msg, setMsg] = useState('Verifying your email...');
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!token) {
      setMsg('Missing verification token.');
      return;
    }
    apiFetch<{ message: string }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then((r) => {
        setOk(true);
        setMsg(r.message);
      })
      .catch((err) => setMsg((err as Error).message));
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="glass-elevated rounded-3xl p-8">
        <CheckCircle2 className={`mx-auto h-12 w-12 ${ok ? 'text-[#C6FF45]' : 'text-amber-400'}`} />
        <h1 className="mt-4 font-editorial text-2xl font-bold text-[#F5F3EC]">
          ZERO-ONE Email Verification
        </h1>
        <p className="mt-2 text-sm text-[#A6ABB1]">{msg}</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-xl bg-[#C6FF45] px-5 py-2.5 text-sm font-bold text-[#0B0D0F]"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
