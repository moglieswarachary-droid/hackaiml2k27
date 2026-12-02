import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  Calendar,
  CreditCard,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Upload,
  Users,
} from 'lucide-react';
import {
  IndividualCardData,
  IndividualIDCardView,
  TeamPassCardView,
  TeamPassData,
} from '../components/DigitalIDCard';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { apiFetch } from '../lib/api';

type Tab = 'overview' | 'idcard' | 'team' | 'submission' | 'schedule' | 'certificates';

export function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { tracks } = useEvent();
  const [tab, setTab] = useState<Tab>('overview');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [cards, setCards] = useState<{
    individualCard: IndividualCardData | null;
    teamPass: TeamPassData | null;
  }>({ individualCard: null, teamPass: null });
  const [announcements, setAnnouncements] = useState<
    Array<{ id: string; title: string; content: string; priority: string; publishedAt: string }>
  >([]);
  const [problems, setProblems] = useState<Array<{ id: string; code: string; title: string }>>([]);
  const [subForm, setSubForm] = useState({
    title: '',
    abstract: '',
    solutionDesc: '',
    trackId: '',
    problemStatementId: '',
    technologies: '',
    githubUrl: '',
    liveDemoUrl: '',
    videoUrl: '',
    presentationUrl: '',
  });
  const [subMsg, setSubMsg] = useState<string | null>(null);
  const [subErr, setSubErr] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const [dash, cardRes, annRes, probRes] = await Promise.all([
        apiFetch<{ participant: Record<string, unknown> }>('/api/participant/dashboard'),
        apiFetch<{ individualCard: IndividualCardData | null; teamPass: TeamPassData | null }>(
          '/api/id-cards/my'
        ),
        apiFetch<{ announcements: typeof announcements }>('/api/public/announcements'),
        apiFetch<{ problems: typeof problems }>('/api/public/problems'),
      ]);
      setData(dash.participant);
      setCards(cardRes);
      setAnnouncements(annRes.announcements);
      setProblems(probRes.problems);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const existingSub = (dash.participant as any)?.teamMembers?.[0]?.team?.submissions?.[0];
      if (existingSub) {
        setSubForm({
          title: existingSub.title || '',
          abstract: existingSub.abstract || '',
          solutionDesc: existingSub.solutionDesc || '',
          trackId: existingSub.trackId || '',
          problemStatementId: existingSub.problemStatementId || '',
          technologies: (existingSub.technologies || []).join(', '),
          githubUrl: existingSub.githubUrl || '',
          liveDemoUrl: existingSub.liveDemoUrl || '',
          videoUrl: existingSub.videoUrl || '',
          presentationUrl: existingSub.presentationUrl || '',
        });
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveSubmission = async (isFinal: boolean) => {
    setSubMsg(null);
    setSubErr(null);
    try {
      await apiFetch('/api/participant/submission', {
        method: 'POST',
        body: JSON.stringify({
          ...subForm,
          trackId: subForm.trackId || tracks[0]?.id,
          technologies: subForm.technologies
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          isFinal,
        }),
      });
      setSubMsg(isFinal ? 'Project submitted successfully!' : 'Draft saved.');
      await loadDashboard();
    } catch (err) {
      setSubErr((err as Error).message);
    }
  };

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiFetch<{ fileUrl: string }>('/api/participant/submission/upload', {
        method: 'POST',
        body: fd,
      });
      setSubForm((prev) => ({ ...prev, presentationUrl: res.fileUrl }));
      setSubMsg('Presentation file uploaded.');
    } catch (err) {
      setSubErr((err as Error).message);
    }
  };

  const reg = data?.registrations?.[0];
  const team = data?.teamMembers?.[0]?.team;

  const navItems: Array<{ id: Tab; label: string; icon: React.ElementType }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'idcard', label: 'Digital ID Card', icon: CreditCard },
    { id: 'team', label: 'Team Details', icon: Users },
    { id: 'submission', label: 'Project Submission', icon: FolderGit2 },
    { id: 'schedule', label: 'Announcements', icon: Bell },
    { id: 'certificates', label: 'Certificates', icon: Award },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 lg:w-64">
        <div className="lab-card-dark rounded-2xl p-4">
          <div className="border-b border-white/10 pb-3">
            <div className="font-display text-base font-bold text-white">
              {user?.fullName}
            </div>
            <div className="font-mono-tech text-xs text-[#596BFF]">
              {data?.participantId?.code || 'ID PENDING APPROVAL'}
            </div>
          </div>
          <nav className="mt-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex shrink-0 whitespace-nowrap items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#C6FF45] font-bold text-[#0B0D0F]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
            <button
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="flex shrink-0 whitespace-nowrap items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer lg:mt-2 lg:border-t lg:border-white/10 lg:pt-3"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 space-y-6">
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="lab-card-dark rounded-2xl p-6">
              <h1 className="font-editorial text-2xl font-bold text-[#F5F3EC]">
                ZERO-ONE Participant Workspace — {data?.fullName || user?.fullName}
              </h1>
              <p className="mt-1 text-xs text-[#A6ABB1]">
                Venue: <span className="text-[#F5F3EC]">AK BLOCK, Kuppam Engineering College</span>, Kuppam, Andhra Pradesh
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-[#101114] p-4">
                  <div className="font-mono-tech text-[10px] text-slate-400">REGISTRATION ID</div>
                  <div className="mt-1 font-mono-tech text-sm font-bold text-white">
                    {reg?.registrationCode || 'N/A'}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#101114] p-4">
                  <div className="font-mono-tech text-[10px] text-slate-400">PARTICIPANT ID</div>
                  <div className="mt-1 font-mono-tech text-sm font-bold text-[#C6FF45]">
                    {data?.participantId?.code || 'PENDING'}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#101114] p-4">
                  <div className="font-mono-tech text-[10px] text-slate-400">TEAM ID</div>
                  <div className="mt-1 font-mono-tech text-sm font-bold text-[#596BFF]">
                    {team?.teamId?.code || 'INDIVIDUAL'}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#101114] p-4">
                  <div className="font-mono-tech text-[10px] text-slate-400">STATUS</div>
                  <div className="mt-1 font-mono-tech text-sm font-bold text-emerald-400">
                    {reg?.status || 'UNKNOWN'}
                  </div>
                </div>
              </div>
            </div>

            {cards.individualCard && (
              <div className="lab-card-dark rounded-2xl p-6">
                <IndividualIDCardView card={cards.individualCard} />
              </div>
            )}
          </div>
        )}

        {tab === 'idcard' && (
          <div className="space-y-6">
            {cards.individualCard ? (
              <div className="lab-card-dark rounded-2xl p-6">
                <IndividualIDCardView card={cards.individualCard} />
              </div>
            ) : (
              <div className="lab-card-dark rounded-2xl p-8 text-center text-sm text-slate-300">
                Your Digital ID Card will be generated automatically once your email is verified and your registration is approved by the organizing committee.
              </div>
            )}
            {cards.teamPass && <TeamPassCardView pass={cards.teamPass} />}
          </div>
        )}

        {tab === 'team' && (
          <div className="lab-card-dark rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white">Team Roster</h2>
            {team ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="text-slate-400">Team: </span>
                    <span className="font-bold text-white">{team.name}</span>
                  </div>
                  <div className="font-mono-tech text-xs text-[#596BFF]">
                    {team.teamId?.code || 'PENDING'} • INVITE: {team.inviteCode}
                  </div>
                </div>
                <div className="divide-y divide-white/8 rounded-xl border border-white/10 bg-[#101114]">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {team.members.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between px-4 py-3 text-sm">
                      <div>
                        <span className="font-medium text-white">{m.participant.fullName}</span>
                        <span className="ml-2 rounded bg-white/8 px-2 py-0.5 font-mono-tech text-[10px] text-slate-300">
                          {m.role}
                        </span>
                      </div>
                      <span className="font-mono-tech text-xs text-[#C6FF45]">
                        {m.participant.participantId?.code || 'PENDING'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">You are registered as an Individual Participant.</p>
            )}
          </div>
        )}

        {tab === 'submission' && (
          <div className="lab-card-dark rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Project Submission</h2>
            {subMsg && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                {subMsg}
              </div>
            )}
            {subErr && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {subErr}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                placeholder="Project Title *"
                value={subForm.title}
                onChange={(e) => setSubForm({ ...subForm, title: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
              />
              <select
                value={subForm.trackId || tracks[0]?.id || ''}
                onChange={(e) => setSubForm({ ...subForm, trackId: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              >
                {tracks.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <select
                value={subForm.problemStatementId}
                onChange={(e) => setSubForm({ ...subForm, problemStatementId: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              >
                <option value="">Open / Custom Problem</option>
                {problems.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} — {p.title}</option>
                ))}
              </select>
              <textarea
                rows={3}
                placeholder="Abstract *"
                value={subForm.abstract}
                onChange={(e) => setSubForm({ ...subForm, abstract: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
              />
              <textarea
                rows={4}
                placeholder="Solution Architecture & Description *"
                value={subForm.solutionDesc}
                onChange={(e) => setSubForm({ ...subForm, solutionDesc: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
              />
              <input
                placeholder="Technologies Used (comma separated, e.g. React, PyTorch, FastAPI) *"
                value={subForm.technologies}
                onChange={(e) => setSubForm({ ...subForm, technologies: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
              />
              <input
                type="url"
                placeholder="GitHub Repository URL *"
                value={subForm.githubUrl}
                onChange={(e) => setSubForm({ ...subForm, githubUrl: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="url"
                placeholder="Live Demo URL (optional)"
                value={subForm.liveDemoUrl}
                onChange={(e) => setSubForm({ ...subForm, liveDemoUrl: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="url"
                placeholder="Video Demo URL (optional)"
                value={subForm.videoUrl}
                onChange={(e) => setSubForm({ ...subForm, videoUrl: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-slate-200">
                <Upload className="h-4 w-4 text-[#596BFF]" />
                {subForm.presentationUrl ? 'Presentation Uploaded' : 'Upload Presentation PDF'}
                <input type="file" accept=".pdf,.zip" onChange={handleUploadPdf} className="hidden" />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSaveSubmission(false)}
                className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/5"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={() => handleSaveSubmission(true)}
                className="rounded-xl bg-[#C6FF45] px-5 py-2.5 text-xs font-bold text-[#101114] hover:bg-[#b3eb36]"
              >
                Submit Final Project
              </button>
            </div>
          </div>
        )}

        {tab === 'schedule' && (
          <div className="lab-card-dark rounded-2xl p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <Calendar className="h-5 w-5 text-[#596BFF]" /> Announcements
            </h2>
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-400">No announcements published yet.</p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="rounded-xl border border-white/10 bg-[#101114] p-4">
                  <div className="font-mono-tech text-[10px] text-[#C6FF45]">{a.priority}</div>
                  <div className="mt-1 font-display text-base font-bold text-white">{a.title}</div>
                  <p className="mt-1 text-xs text-slate-300">{a.content}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'certificates' && (
          <div className="lab-card-dark rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-white">Certificates</h2>
            {data?.certificates?.length ? (
              <div className="mt-4 space-y-3">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {data.certificates.map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#101114] p-4">
                    <div>
                      <div className="font-display font-bold text-white">{c.title}</div>
                      <div className="font-mono-tech text-xs text-[#596BFF]">{c.certificateCode}</div>
                    </div>
                    <span className="rounded bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">
                      ISSUED
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                Certificates will appear here once issued and published by the organizing committee.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
