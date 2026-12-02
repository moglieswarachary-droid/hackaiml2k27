import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileDown,
  FolderGit2,
  Handshake,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  QrCode,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Terminal,
  Trash2,
  Trophy,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { apiFetch } from '../lib/api';

type AdminTab =
  | 'overview'
  | 'registrations'
  | 'participants'
  | 'idcards'
  | 'certificates'
  | 'mails'
  | 'submissions'
  | 'problems'
  | 'sponsors'
  | 'announcements'
  | 'config';

const SPONSOR_TIERS = [
  'GOLD PARTNERS',
  'SILVER PARTNERS',
  'BRONZE PARTNERS',
  'ASSOCIATE PARTNERS',
];

export function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { config, tracks, refreshEvent } = useEvent();
  const [tab, setTab] = useState<AdminTab>('overview');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [metrics, setMetrics] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [registrations, setRegistrations] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [participants, setParticipants] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [teams, setTeams] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cards, setCards] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [certificates, setCertificates] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [enquiries, setEnquiries] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [emails, setEmails] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [submissions, setSubmissions] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [judges, setJudges] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [problems, setProblems] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sponsors, setSponsors] = useState<any[]>([]);
  const [searchQ, setSearchQ] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [cfgForm, setCfgForm] = useState({
    hackathonName: 'ZERO-ONE HACKATHON',
    edition: '2026',
    idPrefix: 'KEC26',
    venue: 'AK BLOCK, Kuppam Engineering College, Kuppam, Andhra Pradesh, India',
    officialEmail: '',
    emergencyContact: '',
    winnersPublished: false,
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [annForm, setAnnForm] = useState({ title: '', content: '', priority: 'NORMAL' });
  const [editingProblemId, setEditingProblemId] = useState<string | null>(null);
  const [probForm, setProbForm] = useState({
    code: '',
    title: '',
    trackId: '',
    description: '',
    requirements: '',
    expectedOutcomes: '',
  });
  const [sponsorForm, setSponsorForm] = useState({
    name: '',
    category: 'GOLD PARTNERS',
    logoUrl: '',
    description: '',
    websiteUrl: '',
    orderIndex: 0,
    isPublished: true,
  });
  const [certForm, setCertForm] = useState({
    participantId: '',
    type: 'PARTICIPATION',
    title: 'Certificate of Participation — ZERO-ONE HACKATHON',
    isPublished: true,
  });
  const [replyTarget, setReplyTarget] = useState<{
    id: string;
    email: string;
    name: string;
    subject: string;
  } | null>(null);
  const [mailForm, setMailForm] = useState({ to: '', subject: '', message: '' });
  const [assignForm, setAssignForm] = useState({ judgeId: '', teamId: '' });

  useEffect(() => {
    if (config) {
      setCfgForm({
        hackathonName: config.hackathonName,
        edition: config.edition,
        idPrefix: config.idPrefix,
        venue: config.venue,
        officialEmail: config.officialEmail,
        emergencyContact: config.emergencyContact,
        winnersPublished: config.winnersPublished,
      });
    }
  }, [config]);

  const loadData = useCallback(async () => {
    try {
      const [
        mRes,
        rRes,
        pRes,
        tRes,
        cRes,
        certRes,
        enqRes,
        mailRes,
        sRes,
        jRes,
        probRes,
        spRes,
        audRes,
      ] = await Promise.all([
        apiFetch<{ metrics: Record<string, unknown> }>('/api/admin/metrics'),
        apiFetch<{ registrations: unknown[] }>(`/api/admin/registrations?q=${encodeURIComponent(searchQ)}`),
        apiFetch<{ participants: unknown[] }>(`/api/admin/participants?q=${encodeURIComponent(searchQ)}`),
        apiFetch<{ teams: unknown[] }>(`/api/admin/teams?q=${encodeURIComponent(searchQ)}`),
        apiFetch<{ cards: unknown[] }>(`/api/admin/id-cards?q=${encodeURIComponent(searchQ)}`),
        apiFetch<{ certificates: unknown[] }>('/api/admin/certificates').catch(() => ({ certificates: [] })),
        apiFetch<{ enquiries: unknown[] }>('/api/admin/enquiries').catch(() => ({ enquiries: [] })),
        apiFetch<{ emails: unknown[] }>('/api/admin/emails').catch(() => ({ emails: [] })),
        apiFetch<{ submissions: unknown[] }>('/api/admin/submissions'),
        apiFetch<{ judges: unknown[] }>('/api/admin/judges'),
        apiFetch<{ problems: unknown[] }>('/api/public/problems'),
        apiFetch<{ sponsors: unknown[] }>('/api/public/sponsors'),
        apiFetch<{ logs: unknown[] }>('/api/admin/audit-logs').catch(() => ({ logs: [] })),
      ]);
      setMetrics(mRes.metrics);
      setRegistrations(rRes.registrations);
      setParticipants(pRes.participants);
      setTeams(tRes.teams);
      setCards(cRes.cards);
      setCertificates(certRes.certificates);
      setEnquiries(enqRes.enquiries);
      setEmails(mailRes.emails);
      setSubmissions(sRes.submissions);
      setJudges(jRes.judges);
      setProblems(probRes.problems);
      setSponsors(spRes.sponsors);
      setAuditLogs(audRes.logs);
    } catch {
      // role-scoped permissions
    }
  }, [searchQ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleApprove = async (id: string) => {
    try {
      await apiFetch(`/api/admin/registrations/${id}/approve`, { method: 'POST' });
      notify('Registration approved and ZERO-ONE ID cards generated.');
      loadData();
    } catch (err) {
      notify((err as Error).message);
    }
  };

  const handleReject = async (id: string) => {
    await apiFetch(`/api/admin/registrations/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason: 'Does not meet eligibility criteria.' }),
    });
    notify('Registration rejected.');
    loadData();
  };

  const handleRevokeCard = async (id: string) => {
    await apiFetch(`/api/admin/id-cards/${id}/revoke`, {
      method: 'POST',
      body: JSON.stringify({ reason: 'Revoked by administrator.' }),
    });
    notify('ID card revoked.');
    loadData();
  };

  const handleReissueCard = async (id: string) => {
    await apiFetch(`/api/admin/id-cards/${id}/reissue`, { method: 'POST' });
    notify('ID card reissued with new QR token.');
    loadData();
  };

  const handleUploadSponsorLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    const res = await apiFetch<{ logoUrl: string }>('/api/admin/sponsors/upload-logo', {
      method: 'POST',
      body: fd,
    });
    setSponsorForm((prev) => ({ ...prev, logoUrl: res.logoUrl }));
    notify('Sponsor logo uploaded.');
  };

  const handleSaveSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/sponsors', {
      method: 'POST',
      body: JSON.stringify(sponsorForm),
    });
    setSponsorForm({
      name: '',
      category: 'GOLD PARTNERS',
      logoUrl: '',
      description: '',
      websiteUrl: '',
      orderIndex: 0,
      isPublished: true,
    });
    notify('Sponsor saved.');
    loadData();
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.participantId) return;
    await apiFetch('/api/admin/certificates/issue', {
      method: 'POST',
      body: JSON.stringify(certForm),
    });
    notify('Certificate issued.');
    loadData();
  };

  const handleSendMail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (replyTarget) {
      await apiFetch(`/api/admin/enquiries/${replyTarget.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ subject: mailForm.subject, message: mailForm.message }),
      });
      notify(`Manual reply sent to ${replyTarget.email}`);
      setReplyTarget(null);
    } else {
      await apiFetch('/api/admin/emails/send', {
        method: 'POST',
        body: JSON.stringify(mailForm),
      });
      notify(`Email sent to ${mailForm.to}`);
    }
    setMailForm({ to: '', subject: '', message: '' });
    loadData();
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/config', {
      method: 'PUT',
      body: JSON.stringify(cfgForm),
    });
    await refreshEvent();
    notify('Event configuration updated.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(pwForm),
      });
      setPwForm({ currentPassword: '', newPassword: '' });
      notify('Admin password updated securely.');
    } catch (err) {
      notify((err as Error).message);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
    { id: 'overview', label: 'Analytics', icon: BarChart3 },
    { id: 'registrations', label: 'Registrations', icon: CheckCircle2 },
    { id: 'participants', label: 'Participants & Teams', icon: Users },
    { id: 'idcards', label: 'ID Cards & Bulk PDF', icon: CreditCard },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'mails', label: 'Contact & Mails', icon: Mail },
    { id: 'submissions', label: 'Submissions & Jury', icon: FolderGit2 },
    { id: 'problems', label: '3 Problem Statements', icon: Terminal },
    { id: 'sponsors', label: 'Sponsors & Tiers', icon: Handshake },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'config', label: 'Config & Security', icon: Settings },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 lg:w-64">
        <div className="glass-elevated rounded-2xl p-4">
          <div className="border-b border-white/10 pb-3">
            <div className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-[#C6FF45]">
              ZERO-ONE // OPS
            </div>
            <div className="mt-1 font-display text-lg font-semibold text-[#F5F3EC]">
              Control Centre
            </div>
            <div className="mt-1 truncate font-mono-tech text-[10px] text-[#A6ABB1]">
              {user?.email}
            </div>
          </div>
          <nav className="mt-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 whitespace-nowrap items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#C6FF45] font-bold text-[#0B0D0F]'
                    : 'text-[#A6ABB1] hover:bg-white/5 hover:text-[#F5F3EC]'
                }`}
              >
                <t.icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            ))}
            <div className="hidden border-t border-white/10 pt-3 mt-2 space-y-1.5 lg:block">
              <Link
                to="/checkin"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#A6ABB1] hover:bg-white/5 hover:text-[#F5F3EC]"
              >
                <QrCode className="h-4 w-4 text-[#596BFF]" />
                <span>QR Check-In Desk</span>
              </Link>
              <Link
                to="/judging"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#A6ABB1] hover:bg-white/5 hover:text-[#F5F3EC]"
              >
                <Trophy className="h-4 w-4 text-[#C6FF45]" />
                <span>Judging Portal</span>
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </nav>
        </div>
      </aside>

      <main className="min-w-0 flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-semibold text-[#F5F3EC] sm:text-3xl">
            {tabs.find((x) => x.id === tab)?.label}
          </h1>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#A6ABB1]" />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search ID, name, email, team..."
              className="w-full rounded-xl border border-white/12 bg-[#856C57] py-2 pl-9 pr-3 text-xs text-[#F5F3EC] focus:border-[#C6FF45] focus:outline-none"
            />
          </div>
        </div>

        {toast && (
          <div className="rounded-xl border border-[#C6FF45]/40 bg-[#C6FF45]/10 px-4 py-2.5 text-xs text-[#C6FF45]">
            {toast}
          </div>
        )}

        {tab === 'overview' && metrics && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Registrations', val: metrics.totalRegistrations },
                { label: 'Participants', val: metrics.individualParticipants },
                { label: 'Total Teams', val: metrics.totalTeams },
                { label: 'Verified Emails', val: metrics.verifiedParticipants },
                { label: 'Pending Approvals', val: metrics.pendingApprovals },
                { label: 'Approved', val: metrics.approvedRegistrations },
                { label: 'Project Submissions', val: metrics.totalSubmissions },
                { label: 'Checked In at AK BLOCK', val: metrics.totalCheckedIn },
              ].map((m) => (
                <div key={m.label} className="glass-elevated rounded-2xl p-5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A6ABB1]">
                    {m.label}
                  </div>
                  <div className="mt-2 font-display text-3xl font-semibold text-[#F5F3EC]">{m.val}</div>
                </div>
              ))}
            </div>

            {metrics.trackStats && (
              <div className="glass-elevated rounded-2xl p-5">
                <h2 className="font-display text-sm font-semibold text-[#F5F3EC]">
                  Track Registration Distribution
                </h2>
                <div className="mt-4 space-y-2.5">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {metrics.trackStats.map((ts: any) => (
                    <div key={ts.id} className="flex items-center gap-3 text-xs">
                      <div className="w-44 truncate text-[#A6ABB1]">{ts.name}</div>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#C6FF45]"
                          style={{
                            width: `${Math.min(100, (ts.registrations || 0) * 20)}%`,
                          }}
                        />
                      </div>
                      <div className="w-8 text-right font-mono-tech text-[#F5F3EC]">
                        {ts.registrations}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'registrations' && (
          <div className="glass-elevated overflow-x-auto rounded-2xl p-4">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 font-mono-tech text-[11px] text-[#A6ABB1]">
                <tr>
                  <th className="py-3 px-2">REG CODE</th>
                  <th className="py-3 px-2">APPLICANT</th>
                  <th className="py-3 px-2">TYPE / TEAM</th>
                  <th className="py-3 px-2">EMAIL VERIFIED</th>
                  <th className="py-3 px-2">STATUS</th>
                  <th className="py-3 px-2">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {registrations.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-2 font-mono-tech text-[#C6FF45]">{r.registrationCode}</td>
                    <td className="py-3 px-2">
                      <div className="font-semibold text-[#F5F3EC]">{r.participant.fullName}</div>
                      <div className="text-[#A6ABB1]">{r.participant.email}</div>
                    </td>
                    <td className="py-3 px-2">
                      <div>{r.type}</div>
                      {r.team && <div className="text-[#596BFF]">{r.team.name}</div>}
                    </td>
                    <td className="py-3 px-2">
                      {r.participant.user.emailVerified ? (
                        <span className="text-emerald-400">YES</span>
                      ) : (
                        <span className="text-amber-400">NO</span>
                      )}
                    </td>
                    <td className="py-3 px-2 font-mono-tech">{r.status}</td>
                    <td className="py-3 px-2">
                      <div className="flex gap-2">
                        {r.status !== 'APPROVED' && (
                          <button
                            onClick={() => handleApprove(r.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-emerald-300 hover:bg-emerald-500/30"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </button>
                        )}
                        {r.status !== 'REJECTED' && (
                          <button
                            onClick={() => handleReject(r.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 text-rose-300 hover:bg-rose-500/30"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'participants' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <a
                href="/api/admin/participants/export?format=csv"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#F5F3EC] hover:bg-white/10"
              >
                <FileDown className="h-4 w-4 text-[#C6FF45]" /> Export CSV
              </a>
              <a
                href="/api/admin/participants/export?format=xlsx"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF45] px-4 py-2 text-xs font-bold text-[#0B0D0F] hover:bg-[#d4ff70]"
              >
                <FileDown className="h-4 w-4" /> Export Excel (.xlsx)
              </a>
            </div>
            <div className="glass-elevated overflow-x-auto rounded-2xl p-4">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 font-mono-tech text-[11px] text-[#A6ABB1]">
                  <tr>
                    <th className="py-3 px-2">PARTICIPANT ID</th>
                    <th className="py-3 px-2">NAME</th>
                    <th className="py-3 px-2">COLLEGE</th>
                    <th className="py-3 px-2">TEAM</th>
                    <th className="py-3 px-2">CHECK-IN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {participants.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-2 font-mono-tech text-[#C6FF45]">
                        {p.participantId?.code || 'PENDING'}
                      </td>
                      <td className="py-3 px-2">
                        <div className="font-semibold text-[#F5F3EC]">{p.fullName}</div>
                        <div className="text-[#A6ABB1]">{p.email}</div>
                      </td>
                      <td className="py-3 px-2 text-[#A6ABB1]">{p.collegeName}</td>
                      <td className="py-3 px-2 text-[#596BFF]">
                        {p.teamMembers?.[0]?.team?.name || 'Individual'}
                      </td>
                      <td className="py-3 px-2">
                        {p.checkIns?.length > 0 ? 'CHECKED IN' : 'NOT YET'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'idcards' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <a
                href="/api/id-cards/bulk/pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C6FF45] px-4 py-2 text-xs font-bold text-[#0B0D0F] hover:bg-[#d4ff70]"
              >
                <FileDown className="h-4 w-4" /> Download Bulk Printable PDF
              </a>
            </div>
            <div className="glass-elevated overflow-x-auto rounded-2xl p-4">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 font-mono-tech text-[11px] text-[#A6ABB1]">
                  <tr>
                    <th className="py-3 px-2">CARD NO</th>
                    <th className="py-3 px-2">TYPE</th>
                    <th className="py-3 px-2">HOLDER / TEAM</th>
                    <th className="py-3 px-2">STATUS</th>
                    <th className="py-3 px-2">CONTROLS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {cards.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-2 font-mono-tech text-[#C6FF45]">{c.cardNumber}</td>
                      <td className="py-3 px-2">{c.isTeamPass ? 'TEAM PASS' : 'INDIVIDUAL'}</td>
                      <td className="py-3 px-2">
                        {c.isTeamPass ? (
                          <span className="font-semibold text-[#F5F3EC]">
                            {c.team?.name} ({c.team?.teamId?.code})
                          </span>
                        ) : (
                          <span className="font-semibold text-[#F5F3EC]">
                            {c.participant?.fullName} ({c.participant?.participantId?.code})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 font-mono-tech">{c.status}</td>
                      <td className="py-3 px-2">
                        <div className="flex flex-wrap gap-2">
                          {c.status === 'ACTIVE' && (
                            <>
                              <a
                                href={`/api/id-cards/${c.id}/pdf`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded bg-white/10 px-2.5 py-1 text-[#F5F3EC] hover:bg-white/20"
                              >
                                PDF
                              </a>
                              {c.verificationToken?.token && (
                                <a
                                  href={`/verify/${c.verificationToken.token}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-1 text-[#C6FF45]"
                                >
                                  Verify <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              <button
                                onClick={() => handleReissueCard(c.id)}
                                className="inline-flex items-center gap-1 rounded bg-[#596BFF]/20 px-2.5 py-1 text-[#9CB0FF]"
                              >
                                <RefreshCw className="h-3 w-3" /> Reissue
                              </button>
                              <button
                                onClick={() => handleRevokeCard(c.id)}
                                className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2.5 py-1 text-rose-300"
                              >
                                <ShieldAlert className="h-3 w-3" /> Revoke
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'certificates' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={handleIssueCertificate} className="glass-elevated space-y-3 rounded-2xl p-6 text-xs lg:col-span-5">
              <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                Issue Certificate
              </h2>
              <select
                required
                value={certForm.participantId}
                onChange={(e) => setCertForm({ ...certForm, participantId: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2.5 text-[#F5F3EC]"
              >
                <option value="">Select Participant</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.participantId?.code || 'PENDING'})
                  </option>
                ))}
              </select>
              <select
                value={certForm.type}
                onChange={(e) => setCertForm({ ...certForm, type: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2.5 text-[#F5F3EC]"
              >
                <option value="PARTICIPATION">PARTICIPATION</option>
                <option value="WINNER">WINNER</option>
                <option value="RUNNER_UP">RUNNER_UP</option>
                <option value="SPECIAL_AWARD">SPECIAL_AWARD</option>
                <option value="MENTOR">MENTOR</option>
              </select>
              <input
                required
                value={certForm.title}
                onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2.5 text-[#F5F3EC]"
              />
              <label className="flex items-center gap-2 text-[#F5F3EC]">
                <input
                  type="checkbox"
                  checked={certForm.isPublished}
                  onChange={(e) => setCertForm({ ...certForm, isPublished: e.target.checked })}
                />
                Publish immediately to Participant Dashboard
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#C6FF45] py-2.5 font-bold text-[#0B0D0F]"
              >
                Issue Certificate
              </button>
            </form>

            <div className="glass-elevated overflow-x-auto rounded-2xl p-4 lg:col-span-7">
              <h2 className="mb-3 font-display text-base font-semibold text-[#F5F3EC]">
                Generated Certificates ({certificates.length})
              </h2>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 font-mono-tech text-[11px] text-[#A6ABB1]">
                  <tr>
                    <th className="py-2 px-2">CODE</th>
                    <th className="py-2 px-2">RECIPIENT</th>
                    <th className="py-2 px-2">TYPE</th>
                    <th className="py-2 px-2">PUBLISHED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {certificates.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 px-2 font-mono-tech text-[#C6FF45]">{c.certificateCode}</td>
                      <td className="py-2.5 px-2 text-[#F5F3EC]">
                        {c.participant?.fullName || c.team?.name}
                      </td>
                      <td className="py-2.5 px-2">{c.type}</td>
                      <td className="py-2.5 px-2">
                        <button
                          onClick={async () => {
                            await apiFetch(`/api/admin/certificates/${c.id}/publish`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isPublished: !c.isPublished }),
                            });
                            loadData();
                          }}
                          className={`rounded px-2 py-0.5 font-mono-tech text-[10px] ${
                            c.isPublished
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/10 text-[#A6ABB1]'
                          }`}
                        >
                          {c.isPublished ? 'PUBLISHED' : 'DRAFT'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'mails' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Contact Enquiries */}
            <div className="glass-elevated rounded-2xl p-5 lg:col-span-7">
              <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                Contact Enquiries ({enquiries.length})
              </h2>
              <div className="mt-4 space-y-3">
                {enquiries.length === 0 ? (
                  <p className="text-xs text-[#A6ABB1]">No contact enquiries received yet.</p>
                ) : (
                  enquiries.map((e) => (
                    <div key={e.id} className="rounded-xl border border-white/10 bg-[#997E67] p-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#F5F3EC]">{e.name} ({e.email})</span>
                        <span
                          className={`rounded px-2 py-0.5 font-mono-tech text-[10px] ${
                            e.status === 'RESOLVED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {e.status}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-[#C6FF45]">{e.subject}</div>
                      <p className="mt-1 text-[#A6ABB1]">{e.message}</p>
                      {e.replyNote && (
                        <div className="mt-2 border-t border-white/10 pt-2 text-[11px] text-emerald-300">
                          Replied: {e.replyNote}
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setReplyTarget({
                            id: e.id,
                            email: e.email,
                            name: e.name,
                            subject: e.subject,
                          });
                          setMailForm({
                            to: e.email,
                            subject: `Re: ${e.subject}`,
                            message: '',
                          });
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#596BFF] px-3 py-1.5 font-semibold text-white"
                      >
                        <Send className="h-3 w-3" /> Send Manual Reply
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Manual Mail Composer + Sent Mail Log */}
            <div className="space-y-6 lg:col-span-5">
              <form onSubmit={handleSendMail} className="glass-elevated space-y-3 rounded-2xl p-5 text-xs">
                <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                  {replyTarget ? `Reply to ${replyTarget.name}` : 'Compose Manual Email'}
                </h2>
                <input
                  required
                  type="email"
                  placeholder="Recipient Email"
                  value={mailForm.to}
                  disabled={Boolean(replyTarget)}
                  onChange={(e) => setMailForm({ ...mailForm, to: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <input
                  required
                  placeholder="Email Subject"
                  value={mailForm.subject}
                  onChange={(e) => setMailForm({ ...mailForm, subject: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Write your message..."
                  value={mailForm.message}
                  onChange={(e) => setMailForm({ ...mailForm, message: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF45] px-4 py-2 font-bold text-[#0B0D0F]"
                  >
                    <Send className="h-3.5 w-3.5" /> Send Email
                  </button>
                  {replyTarget && (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTarget(null);
                        setMailForm({ to: '', subject: '', message: '' });
                      }}
                      className="rounded-xl border border-white/15 px-3 py-2 text-[#A6ABB1]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="glass-elevated rounded-2xl p-5 text-xs">
                <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                  Sent Mail Log ({emails.length})
                </h2>
                <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
                  {emails.length === 0 ? (
                    <p className="text-[#A6ABB1]">No outgoing emails logged in this session.</p>
                  ) : (
                    emails.map((m, i) => (
                      <div key={i} className="rounded-lg border border-white/10 bg-[#997E67] p-2.5">
                        <div className="font-semibold text-[#F5F3EC]">{m.subject}</div>
                        <div className="text-[#A6ABB1]">To: {m.to}</div>
                        {m.verifyUrl && (
                          <div className="mt-1 truncate font-mono-tech text-[10px] text-[#C6FF45]">
                            {m.verifyUrl}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'submissions' && (
          <div className="space-y-6">
            <div className="glass-elevated rounded-2xl p-5">
              <h2 className="font-display text-base font-semibold text-[#F5F3EC]">Assign Judge to Team</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                <select
                  value={assignForm.judgeId}
                  onChange={(e) => setAssignForm({ ...assignForm, judgeId: e.target.value })}
                  className="rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-xs text-[#F5F3EC]"
                >
                  <option value="">Select Judge</option>
                  {judges.map((j) => (
                    <option key={j.id} value={j.id}>{j.fullName}</option>
                  ))}
                </select>
                <select
                  value={assignForm.teamId}
                  onChange={(e) => setAssignForm({ ...assignForm, teamId: e.target.value })}
                  className="rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-xs text-[#F5F3EC]"
                >
                  <option value="">Select Team</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <button
                  onClick={async () => {
                    if (!assignForm.judgeId || !assignForm.teamId) return;
                    await apiFetch('/api/admin/judges/assign', {
                      method: 'POST',
                      body: JSON.stringify(assignForm),
                    });
                    notify('Judge assigned to team.');
                    loadData();
                  }}
                  className="rounded-xl bg-[#C6FF45] px-4 py-2 text-xs font-bold text-[#0B0D0F]"
                >
                  Assign
                </button>
              </div>
            </div>

            <div className="glass-elevated overflow-x-auto rounded-2xl p-4">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 font-mono-tech text-[11px] text-[#A6ABB1]">
                  <tr>
                    <th className="py-3 px-2">TEAM</th>
                    <th className="py-3 px-2">PROJECT</th>
                    <th className="py-3 px-2">AVG SCORE</th>
                    <th className="py-3 px-2">STATUS</th>
                    <th className="py-3 px-2">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {submissions.map((s) => {
                    const avg = s.evaluations?.length
                      ? (
                          s.evaluations.reduce((acc: number, e: { totalScore: number }) => acc + e.totalScore, 0) /
                          s.evaluations.length
                        ).toFixed(1)
                      : 'N/A';
                    return (
                      <tr key={s.id}>
                        <td className="py-3 px-2 font-semibold text-[#F5F3EC]">{s.team.name}</td>
                        <td className="py-3 px-2 text-[#A6ABB1]">{s.title}</td>
                        <td className="py-3 px-2 font-mono-tech text-[#C6FF45]">{avg}</td>
                        <td className="py-3 px-2 font-mono-tech">{s.status}</td>
                        <td className="py-3 px-2">
                          <button
                            onClick={async () => {
                              await apiFetch(`/api/admin/submissions/${s.id}/status`, {
                                method: 'PATCH',
                                body: JSON.stringify({ status: 'WINNER' }),
                              });
                              notify('Marked as WINNER.');
                              loadData();
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#C6FF45]/20 px-2.5 py-1 text-[#C6FF45]"
                          >
                            <Trophy className="h-3.5 w-3.5" /> Mark Winner
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'problems' && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              {problems.map((p) => (
                <div key={p.id} className="glass-elevated rounded-2xl p-4 text-xs">
                  <div className="font-mono-tech font-bold text-[#C6FF45]">{p.code}</div>
                  <div className="mt-1 font-display text-sm font-semibold text-[#F5F3EC]">{p.title}</div>
                  <button
                    onClick={() => {
                      setEditingProblemId(p.id);
                      setProbForm({
                        code: p.code,
                        title: p.title,
                        trackId: p.trackId,
                        description: p.description,
                        requirements: p.requirements,
                        expectedOutcomes: p.expectedOutcomes,
                      });
                    }}
                    className="mt-3 rounded-lg border border-white/15 px-3 py-1 text-[#F5F3EC] hover:border-[#C6FF45]"
                  >
                    Edit Challenge
                  </button>
                </div>
              ))}
            </div>

            {editingProblemId && (
              <div className="glass-elevated space-y-3 rounded-2xl p-6 text-xs">
                <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                  Edit Official Problem ({probForm.code})
                </h2>
                <input
                  value={probForm.title}
                  onChange={(e) => setProbForm({ ...probForm, title: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <select
                  value={probForm.trackId}
                  onChange={(e) => setProbForm({ ...probForm, trackId: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                >
                  {tracks.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={probForm.description}
                  onChange={(e) => setProbForm({ ...probForm, description: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <input
                  value={probForm.requirements}
                  onChange={(e) => setProbForm({ ...probForm, requirements: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <input
                  value={probForm.expectedOutcomes}
                  onChange={(e) => setProbForm({ ...probForm, expectedOutcomes: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/admin/problems/${editingProblemId}`, {
                        method: 'PUT',
                        body: JSON.stringify(probForm),
                      });
                      setEditingProblemId(null);
                      notify('Problem statement updated.');
                      loadData();
                    }}
                    className="rounded-xl bg-[#C6FF45] px-4 py-2 font-bold text-[#0B0D0F]"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditingProblemId(null)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-[#A6ABB1]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'sponsors' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handleSaveSponsor} className="glass-elevated space-y-3 rounded-2xl p-6 text-xs">
              <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                Add Official Sponsor
              </h2>
              <input
                required
                placeholder="Sponsor / Partner Name"
                value={sponsorForm.name}
                onChange={(e) => setSponsorForm({ ...sponsorForm, name: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
              />
              <select
                value={sponsorForm.category}
                onChange={(e) => setSponsorForm({ ...sponsorForm, category: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
              >
                {SPONSOR_TIERS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                type="url"
                placeholder="Website URL (optional)"
                value={sponsorForm.websiteUrl}
                onChange={(e) => setSponsorForm({ ...sponsorForm, websiteUrl: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
              />
              <textarea
                rows={2}
                placeholder="Description (optional)"
                value={sponsorForm.description}
                onChange={(e) => setSponsorForm({ ...sponsorForm, description: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-[#F5F3EC]">
                <Upload className="h-4 w-4 text-[#C6FF45]" />
                {sponsorForm.logoUrl ? 'Logo Uploaded' : 'Upload Sponsor Logo'}
                <input type="file" accept="image/*" onChange={handleUploadSponsorLogo} className="hidden" />
              </label>
              <button
                type="submit"
                className="block w-full rounded-xl bg-[#C6FF45] py-2.5 font-bold text-[#0B0D0F]"
              >
                Publish Sponsor
              </button>
            </form>

            <div className="glass-elevated space-y-3 rounded-2xl p-6 text-xs">
              <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                Configured Sponsors ({sponsors.length})
              </h2>
              {sponsors.length === 0 ? (
                <p className="text-[#A6ABB1]">
                  No sponsors published yet. Public pages display branded question-mark (?) placeholders across all 4 tiers until sponsors are added.
                </p>
              ) : (
                sponsors.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#997E67] p-3">
                    <div>
                      <div className="font-mono-tech text-[10px] text-[#C6FF45]">{s.category}</div>
                      <div className="font-semibold text-[#F5F3EC]">{s.name}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await apiFetch(`/api/admin/sponsors/${s.id}`, { method: 'DELETE' });
                        notify('Sponsor removed.');
                        loadData();
                      }}
                      className="text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="glass-elevated max-w-xl space-y-3 rounded-2xl p-6 text-xs">
            <h2 className="font-display text-base font-semibold text-[#F5F3EC]">Publish Announcement</h2>
            <input
              placeholder="Announcement Title"
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
            />
            <textarea
              rows={3}
              placeholder="Announcement Content"
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
              className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
            />
            <button
              onClick={async () => {
                await apiFetch('/api/admin/announcements', {
                  method: 'POST',
                  body: JSON.stringify(annForm),
                });
                setAnnForm({ title: '', content: '', priority: 'NORMAL' });
                notify('Announcement published.');
              }}
              className="rounded-xl bg-[#C6FF45] px-4 py-2 font-bold text-[#0B0D0F]"
            >
              Publish Announcement
            </button>
          </div>
        )}

        {tab === 'config' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handleSaveConfig} className="glass-elevated space-y-4 rounded-2xl p-6 text-xs">
              <h2 className="font-display text-base font-semibold text-[#F5F3EC]">Event Configuration</h2>
              <div>
                <label className="mb-1 block text-[#A6ABB1]">Official Hackathon Name</label>
                <input
                  value={cfgForm.hackathonName}
                  onChange={(e) => setCfgForm({ ...cfgForm, hackathonName: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[#A6ABB1]">Edition</label>
                  <input
                    value={cfgForm.edition}
                    onChange={(e) => setCfgForm({ ...cfgForm, edition: e.target.value })}
                    className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#A6ABB1]">ID Prefix</label>
                  <input
                    value={cfgForm.idPrefix}
                    onChange={(e) => setCfgForm({ ...cfgForm, idPrefix: e.target.value })}
                    className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[#A6ABB1]">Venue</label>
                <input
                  value={cfgForm.venue}
                  onChange={(e) => setCfgForm({ ...cfgForm, venue: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[#A6ABB1]">Official Email</label>
                  <input
                    value={cfgForm.officialEmail}
                    onChange={(e) => setCfgForm({ ...cfgForm, officialEmail: e.target.value })}
                    className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#A6ABB1]">Emergency Contact</label>
                  <input
                    value={cfgForm.emergencyContact}
                    onChange={(e) => setCfgForm({ ...cfgForm, emergencyContact: e.target.value })}
                    className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-[#F5F3EC]">
                <input
                  type="checkbox"
                  checked={cfgForm.winnersPublished}
                  onChange={(e) => setCfgForm({ ...cfgForm, winnersPublished: e.target.checked })}
                />
                Publish Winners Publicly
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[#C6FF45] px-5 py-2.5 font-bold text-[#0B0D0F]"
              >
                Save Configuration
              </button>
            </form>

            <div className="space-y-6">
              <form onSubmit={handleChangePassword} className="glass-elevated space-y-3 rounded-2xl p-6 text-xs">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#F5F3EC]">
                  <Lock className="h-4 w-4 text-[#C6FF45]" />
                  Admin Security &amp; Password
                </div>
                <div className="rounded-xl border border-white/10 bg-[#997E67] p-3 font-mono-tech text-[11px] text-[#A6ABB1]">
                  <div>ADMIN ID: <span className="text-[#F5F3EC]">{user?.id}</span></div>
                  <div>EMAIL: <span className="text-[#C6FF45]">{user?.email}</span></div>
                  <div>SHORTCUT: <span className="text-[#F5F3EC]">Ctrl + Shift + A → /admin</span></div>
                </div>
                <input
                  required
                  type="password"
                  placeholder="Current Password"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <input
                  required
                  minLength={8}
                  type="password"
                  placeholder="New Password (min 8 characters)"
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#997E67] px-3 py-2 text-[#F5F3EC]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#F5F3EC] px-4 py-2 font-semibold text-[#0B0D0F] hover:bg-[#C6FF45]"
                >
                  Update Admin Password
                </button>
              </form>

              <div className="glass-elevated rounded-2xl p-5 text-xs">
                <h2 className="font-display text-base font-semibold text-[#F5F3EC]">
                  Recent Audit Logs ({auditLogs.length})
                </h2>
                <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
                  {auditLogs.slice(0, 15).map((log) => (
                    <div key={log.id} className="flex items-center justify-between border-b border-white/8 pb-1.5">
                      <span className="font-mono-tech text-[11px] text-[#C6FF45]">{log.action}</span>
                      <span className="text-[10px] text-[#A6ABB1]">
                        {new Date(log.createdAt).toLocaleTimeString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
