import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { apiFetch } from '../lib/api';

interface MemberDraft {
  fullName: string;
  email: string;
  mobile: string;
  collegeName: string;
  department: string;
  academicYear: string;
  city: string;
  state: string;
  githubUrl: string;
}

const emptyMember = (): MemberDraft => ({
  fullName: '',
  email: '',
  mobile: '',
  collegeName: '',
  department: '',
  academicYear: '3rd Year',
  city: '',
  state: '',
  githubUrl: '',
});

export function RegisterPage() {
  const { config, tracks } = useEvent();
  const { setTokenAndUser } = useAuth();
  const [step, setStep] = useState(1);
  const [registrationType, setRegistrationType] = useState<'INDIVIDUAL' | 'TEAM'>('TEAM');
  const [trackId, setTrackId] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [leader, setLeader] = useState({
    fullName: '',
    email: '',
    password: '',
    mobile: '',
    collegeName: '',
    department: 'CSE (AI & ML)',
    academicYear: '3rd Year',
    city: '',
    state: '',
    githubUrl: '',
  });

  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState<MemberDraft[]>([emptyMember()]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    registrationCode: string;
    teamInviteCode?: string | null;
    verifyUrl?: string;
  } | null>(null);

  const minSize = config?.minTeamSize ?? 2;
  const maxSize = config?.maxTeamSize ?? 4;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await apiFetch<{ photoUrl: string }>('/api/registrations/upload-photo', {
        method: 'POST',
        body: fd,
      });
      setPhotoUrl(res.photoUrl);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddMember = () => {
    if (1 + members.length >= maxSize) return;
    setMembers([...members, emptyMember()]);
  };

  const handleRemoveMember = (idx: number) => {
    if (1 + members.length <= minSize) return;
    setMembers(members.filter((_, i) => i !== idx));
  };

  const handleNextStep = () => {
    setError(null);
    if (step === 2) {
      if (
        !leader.fullName.trim() ||
        !leader.email.includes('@') ||
        leader.password.length < 8 ||
        leader.mobile.trim().length < 8 ||
        !leader.collegeName.trim() ||
        !leader.department.trim() ||
        !leader.city.trim() ||
        !leader.state.trim()
      ) {
        setError('Please complete all required participant details (password min 8 characters).');
        return;
      }
    }
    if (step === 3 && registrationType === 'TEAM') {
      if (teamName.trim().length < 2) {
        setError('Please enter a Team Name (at least 2 characters).');
        return;
      }
      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (
          !m.fullName.trim() ||
          !m.email.includes('@') ||
          m.mobile.trim().length < 8 ||
          !m.collegeName.trim() ||
          !m.department.trim() ||
          !m.city.trim() ||
          !m.state.trim()
        ) {
          setError(`Please complete all required fields for Team Member #${i + 2}.`);
          return;
        }
      }
    }
    setStep(step + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        token: string;
        registrationCode: string;
        teamInviteCode?: string | null;
        verifyUrl?: string;
      }>('/api/registrations/register', {
        method: 'POST',
        body: JSON.stringify({
          registrationType,
          ...leader,
          photoUrl: photoUrl || undefined,
          trackId: trackId || tracks[0]?.id,
          teamName: registrationType === 'TEAM' ? teamName : undefined,
          members: registrationType === 'TEAM' ? members : undefined,
        }),
      });
      await setTokenAndUser(res.token);
      setConfirmation({
        registrationCode: res.registrationCode,
        teamInviteCode: res.teamInviteCode,
        verifyUrl: res.verifyUrl,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <div className="lab-card-dark rounded-3xl p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          <h1 className="mt-4 font-display text-3xl font-bold text-white">
            Registration Submitted!
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Your unique Registration ID is{' '}
            <span className="font-mono-tech font-bold text-[#C6FF45]">
              {confirmation.registrationCode}
            </span>
          </p>
          {confirmation.teamInviteCode && (
            <p className="mt-1 text-xs text-slate-400">
              Team Invite Code:{' '}
              <span className="font-mono-tech text-[#596BFF]">{confirmation.teamInviteCode}</span>
            </p>
          )}
          <div className="mt-4 rounded-xl border border-white/10 bg-[#14171A] p-3 text-xs text-[#A6ABB1]">
            Venue: <strong className="text-[#F5F3EC]">AK BLOCK, Kuppam Engineering College</strong>, Kuppam, Andhra Pradesh
          </div>
          <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            Please verify your email address so your registration can be approved and your
            ZERO-ONE Digital ID Card &amp; QR Pass can be generated automatically.
          </div>
          {confirmation.verifyUrl && (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#101114] p-3 text-xs">
              <div className="text-slate-400">Development Verification Link:</div>
              <a
                href={confirmation.verifyUrl}
                className="mt-1 block break-all font-mono-tech text-[#596BFF] underline"
              >
                {confirmation.verifyUrl}
              </a>
            </div>
          )}
          <Link
            to="/dashboard"
            className="mt-6 inline-block rounded-xl bg-[#C6FF45] px-6 py-3 text-sm font-bold text-[#101114] hover:bg-[#b3eb36]"
          >
            Open Participant Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const totalSteps = registrationType === 'TEAM' ? 4 : 3;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // National Level Hackathon
      </div>
      <h1 className="mt-2 font-editorial text-3xl font-extrabold text-[#F5F3EC] sm:text-4xl">
        Register for ZERO-ONE HACKATHON
      </h1>
      <p className="mt-2 text-xs text-[#A6ABB1]">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-[#C6FF45] hover:underline">
          Access your Participant Dashboard →
        </Link>
      </p>

      {/* Progress Indicator */}
      <div className="mt-8 flex items-center gap-2">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const s = i + 1;
          const active = s <= step;
          return (
            <div key={s} className="flex flex-1 items-center gap-2">
              <div
                className={`h-2 w-full rounded-full transition-colors ${
                  active ? 'bg-gradient-to-r from-[#C6FF45] to-[#596BFF]' : 'bg-white/10'
                }`}
              />
            </div>
          );
        })}
        <span className="font-mono-tech text-xs text-slate-400">
          STEP {step}/{totalSteps}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="lab-card-dark mt-8 rounded-3xl p-6 sm:p-8">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="mb-3 block font-display text-base font-semibold text-white">
                1. Choose Registration Type
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRegistrationType('TEAM')}
                  className={`rounded-2xl border p-5 text-left transition ${
                    registrationType === 'TEAM'
                      ? 'border-[#C6FF45] bg-[#C6FF45]/15'
                      : 'border-white/10 bg-[#101114]'
                  }`}
                >
                  <Users className="h-6 w-6 text-[#596BFF]" />
                  <div className="mt-3 font-display text-lg font-bold text-white">
                    Team Registration
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    {minSize}–{maxSize} members. Includes individual ID cards + Team Pass.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setRegistrationType('INDIVIDUAL')}
                  className={`rounded-2xl border p-5 text-left transition ${
                    registrationType === 'INDIVIDUAL'
                      ? 'border-[#C6FF45] bg-[#C6FF45]/15'
                      : 'border-white/10 bg-[#101114]'
                  }`}
                >
                  <User className="h-6 w-6 text-[#C6FF45]" />
                  <div className="mt-3 font-display text-lg font-bold text-white">
                    Individual Participant
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Register solo and receive your unique Participant ID & Digital ID Card.
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block font-display text-base font-semibold text-white">
                2. Select Primary Track
              </label>
              <select
                required
                value={trackId || tracks[0]?.id || ''}
                onChange={(e) => setTrackId(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#101114] px-3.5 py-3 text-sm text-white focus:border-[#C6FF45] focus:outline-none"
              >
                {tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              {registrationType === 'TEAM' ? 'Team Leader Details' : 'Participant Details'}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Full Name *"
                value={leader.fullName}
                onChange={(e) => setLeader({ ...leader, fullName: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={leader.email}
                onChange={(e) => setLeader({ ...leader, email: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                type="password"
                minLength={8}
                placeholder="Account Password (min 8 chars) *"
                value={leader.password}
                onChange={(e) => setLeader({ ...leader, password: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                placeholder="Mobile Number *"
                value={leader.mobile}
                onChange={(e) => setLeader({ ...leader, mobile: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                placeholder="College / Institution Name *"
                value={leader.collegeName}
                onChange={(e) => setLeader({ ...leader, collegeName: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
              />
              <input
                required
                placeholder="Department *"
                value={leader.department}
                onChange={(e) => setLeader({ ...leader, department: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <select
                value={leader.academicYear}
                onChange={(e) => setLeader({ ...leader, academicYear: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
              <input
                required
                placeholder="City *"
                value={leader.city}
                onChange={(e) => setLeader({ ...leader, city: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                placeholder="State *"
                value={leader.state}
                onChange={(e) => setLeader({ ...leader, state: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="url"
                placeholder="GitHub Profile URL (optional)"
                value={leader.githubUrl}
                onChange={(e) => setLeader({ ...leader, githubUrl: e.target.value })}
                className="rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white sm:col-span-2"
              />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-slate-200 hover:bg-white/10">
                <Upload className="h-4 w-4 text-[#596BFF]" />
                {uploadingPhoto ? 'Uploading...' : 'Upload Profile Photo (optional)'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photoUrl && (
                <span className="text-xs text-emerald-400">Photo uploaded for ID card!</span>
              )}
            </div>
          </div>
        )}

        {step === 3 && registrationType === 'TEAM' && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Team & Members</h2>
              <p className="text-xs text-slate-400">
                Team size: {minSize} to {maxSize} participants (including Team Leader).
              </p>
            </div>
            <input
              required
              placeholder="Team Name *"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#101114] px-3.5 py-2.5 text-sm text-white"
            />

            <div className="space-y-4">
              {members.map((m, idx) => (
                <div key={idx} className="rounded-2xl border border-white/10 bg-[#101114] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono-tech text-xs text-[#596BFF]">
                      TEAM MEMBER #{idx + 2}
                    </span>
                    {1 + members.length > minSize && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(idx)}
                        className="text-xs text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Full Name *"
                      value={m.fullName}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].fullName = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email *"
                      value={m.email}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].email = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      placeholder="Mobile *"
                      value={m.mobile}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].mobile = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      placeholder="College Name *"
                      value={m.collegeName}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].collegeName = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      placeholder="Department *"
                      value={m.department}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].department = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      placeholder="City *"
                      value={m.city}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].city = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      placeholder="State *"
                      value={m.state}
                      onChange={(e) => {
                        const next = [...members];
                        next[idx].state = e.target.value;
                        setMembers(next);
                      }}
                      className="rounded-lg border border-white/10 bg-[#17191E] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            {1 + members.length < maxSize && (
              <button
                type="button"
                onClick={handleAddMember}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#596BFF]/30 bg-[#596BFF]/10 px-4 py-2 text-xs font-medium text-[#596BFF]"
              >
                <Plus className="h-4 w-4" /> Add Team Member
              </button>
            )}
          </div>
        )}

        {step === totalSteps && (
          <div className="space-y-4 text-sm">
            <h2 className="font-display text-lg font-bold text-white">Review & Confirm</h2>
            <div className="rounded-2xl border border-white/10 bg-[#101114] p-4 space-y-2 text-xs">
              <div><span className="text-slate-400">Type:</span> {registrationType}</div>
              <div><span className="text-slate-400">Applicant:</span> {leader.fullName} ({leader.email})</div>
              <div><span className="text-slate-400">College:</span> {leader.collegeName}</div>
              {registrationType === 'TEAM' && (
                <div><span className="text-slate-400">Team:</span> {teamName} ({1 + members.length} members)</div>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/5"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF45] px-5 py-2.5 text-xs font-bold text-[#101114] hover:bg-[#b3eb36]"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#596BFF] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#435bff] disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
