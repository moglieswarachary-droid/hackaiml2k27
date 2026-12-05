import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  FileDown,
  Printer,
  RotateCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';

export interface IndividualCardData {
  id: string;
  cardNumber: string;
  status: string;
  verificationToken?: { token: string; isRevoked: boolean } | null;
  participant?: {
    fullName: string;
    collegeName: string;
    department: string;
    photoUrl?: string | null;
    participantId?: { code: string } | null;
    teamMembers?: Array<{
      role: string;
      team: { name: string; teamId?: { code: string } | null };
    }>;
  } | null;
}

export interface TeamPassData {
  id: string;
  cardNumber: string;
  status: string;
  verificationToken?: { token: string; isRevoked: boolean } | null;
  team?: {
    name: string;
    collegeName: string;
    teamId?: { code: string } | null;
    track?: { name: string } | null;
    leader?: { fullName: string } | null;
    members: Array<{
      role: string;
      participant: {
        fullName: string;
        participantId?: { code: string } | null;
      };
    }>;
  } | null;
}

export function IndividualIDCardView({ card }: { card: IndividualCardData }) {
  const { config } = useEvent();
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const p = card.participant;
  const tm = p?.teamMembers?.[0];
  const token = card.verificationToken?.token || '';
  const verifyUrl = `${window.location.origin}/verify/${token}`;
  const participantCode = p?.participantId?.code || 'PENDING';
  const roleLabel = tm ? (tm.role === 'LEADER' ? 'Team Leader' : 'Team Member') : 'Individual';

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    const dataUrl = await toPng(cardRef.current, { pixelRatio: 3, backgroundColor: '#101114' });
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${participantCode}-${card.cardNumber}.png`;
    a.click();
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#FFF21A]" />
          <span className="font-display text-sm font-bold text-[#F1EEE5]">
            Official Conference Credential
          </span>
          <span className="rounded bg-[#FFF21A]/15 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#FFF21A]">
            {card.status}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setFlipped((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#F1EEE5]/15 bg-[#17191E] px-3 py-1.5 text-xs text-[#F1EEE5] hover:border-[#FFF21A]/50"
        >
          <RotateCw className="h-3.5 w-3.5 text-[#FFF21A]" />
          {flipped ? 'View Front' : 'View Back'}
        </button>
      </div>

      <div
        ref={cardRef}
        className="mx-auto w-full max-w-[380px] overflow-hidden rounded-2xl border-2 border-[#F1EEE5]/20 bg-[#101114] shadow-2xl"
      >
        <div className="flex h-2 w-full">
          <div className="w-2/3 bg-[#FFF21A]" />
          <div className="w-1/3 bg-[#596BFF]" />
        </div>

        {!flipped ? (
          <div className="p-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#F1EEE5]/12 pb-3.5">
              <div>
                <div className="font-mono-tech text-[10px] font-bold tracking-widest text-[#FFF21A]">
                  ZERO-ONE HACKATHON
                </div>
                <div className="font-mono-tech text-[10px] text-[#A6ABB1]">
                  KUPPAM ENGINEERING COLLEGE • CSE (AI &amp; ML)
                </div>
                <div className="mt-1 font-editorial text-sm font-extrabold text-[#F5F3EC]">
                  BEYOND THE BINARY.{' '}
                  <span className="text-[#596BFF]">{config?.edition || '2026'}</span>
                </div>
              </div>
              <span className="rounded bg-[#F1EEE5] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#101114]">
                PASS
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#F1EEE5]/20 bg-[#17191E]">
                {p?.photoUrl ? (
                  <img
                    src={p.photoUrl}
                    alt={p.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-editorial text-2xl font-extrabold text-[#FFF21A]">
                    {(p?.fullName || 'P')
                      .split(' ')
                      .map((x) => x[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-editorial text-lg font-bold text-[#F1EEE5]">
                  {p?.fullName}
                </div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-[#FFF21A]">
                  {participantCode}
                </div>
                <div className="mt-1.5 inline-block rounded bg-[#596BFF] px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase text-white">
                  {roleLabel}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 rounded-xl border border-[#F1EEE5]/10 bg-[#17191E] p-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#8E929B]">College</span>
                <span className="truncate font-medium text-[#F1EEE5]">{p?.collegeName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8E929B]">Department</span>
                <span className="truncate font-medium text-[#F1EEE5]">{p?.department}</span>
              </div>
              {tm && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#8E929B]">Team</span>
                  <span className="truncate font-bold text-[#FFF21A]">{tm.team.name}</span>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#F1EEE5]/12 pt-4">
              <div>
                <div className="font-mono-tech text-[10px] text-[#8E929B]">
                  CARD: {card.cardNumber}
                </div>
                <div className="mt-1 font-mono-tech text-[11px] font-bold text-[#FFF21A]">
                  VALID // {config?.edition || '[EDITION]'}
                </div>
              </div>
              <div className="rounded-lg bg-[#F1EEE5] p-1.5">
                <QRCodeSVG value={verifyUrl} size={74} level="M" bgColor="#F1EEE5" fgColor="#101114" />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#F1EEE5] p-5 text-[#101114]">
            <div className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#596BFF]">
              Organizer &amp; Verification Info
            </div>
            <div className="mt-3 space-y-2 text-xs text-[#101114]">
              <div>
                <span className="text-[#5A5E66]">Institution: </span>
                <strong>{config?.institutionName || 'Kuppam Engineering College'}</strong>
              </div>
              <div>
                <span className="text-[#5A5E66]">Department: </span>
                {config?.departmentName || 'CSE (Artificial Intelligence & Machine Learning)'}
              </div>
              <div>
                <span className="text-[#5A5E66]">Venue: </span>
                <strong>AK BLOCK, Kuppam Engineering College, Kuppam, AP</strong>
              </div>
              <div>
                <span className="text-[#5A5E66]">Official Email: </span>
                {config?.officialEmail}
              </div>
              <div>
                <span className="text-[#5A5E66]">Emergency Contact: </span>
                <strong>{config?.emergencyContact}</strong>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#101114]/15 bg-[#FAF8F2] p-3 text-[11px] leading-relaxed text-[#5A5E66]">
              <div className="mb-1 font-bold text-[#101114]">Instructions</div>
              <ul className="list-disc space-y-1 pl-4">
                <li>Present this digital or printed badge at check-in desks.</li>
                <li>Non-transferable and cryptographically signed.</li>
                <li>Revoked passes are rejected automatically on scan.</li>
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#101114]/15 pt-4">
              <div className="font-mono-tech text-[11px] text-[#5A5E66]">
                <div>REF: {card.cardNumber}</div>
                <div>PID: {participantCode}</div>
              </div>
              <div className="rounded-lg bg-white p-1.5 border border-[#101114]/15">
                <QRCodeSVG value={verifyUrl} size={64} level="M" fgColor="#101114" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <a
          href={`/api/id-cards/${card.id}/pdf`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF21A] px-3.5 py-2 text-xs font-bold text-[#101114] hover:bg-[#d4ff70]"
        >
          <FileDown className="h-3.5 w-3.5" />
          Download PDF
        </a>
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#F1EEE5]/15 bg-[#17191E] px-3.5 py-2 text-xs font-medium text-[#F1EEE5] hover:border-[#FFF21A]/40"
        >
          <Download className="h-3.5 w-3.5" />
          Download PNG
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#F1EEE5]/15 bg-[#17191E] px-3.5 py-2 text-xs font-medium text-[#F1EEE5] hover:border-[#FFF21A]/40"
        >
          <Printer className="h-3.5 w-3.5" />
          Print
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#596BFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#435bff]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Link' : 'Share Verification Link'}
        </button>
      </div>
    </div>
  );
}

export function TeamPassCardView({ pass }: { pass: TeamPassData }) {
  const { config } = useEvent();
  const team = pass.team;
  if (!team) return null;
  const verifyUrl = `${window.location.origin}/verify/${pass.verificationToken?.token || ''}`;

  return (
    <div className="rounded-2xl border-2 border-[#596BFF]/50 bg-[#14161B] p-5 text-[#F1EEE5]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold text-[#596BFF]">
            <Users className="h-4 w-4" />
            OFFICIAL TEAM IDENTITY PASS
          </div>
          <h3 className="mt-1 font-editorial text-xl font-bold text-[#F1EEE5]">{team.name}</h3>
          <div className="mt-1 font-mono-tech text-xs font-bold text-[#FFF21A]">
            TEAM ID: {team.teamId?.code || 'PENDING'} // PASS: {pass.cardNumber}
          </div>
          <div className="mt-2 text-xs text-[#8E929B]">
            Track: <span className="text-[#F1EEE5]">{team.track?.name || 'Open Innovation'}</span> •
            College: <span className="text-[#F1EEE5]">{team.collegeName}</span>
          </div>
        </div>
        <div className="rounded-lg bg-[#F1EEE5] p-1.5">
          <QRCodeSVG value={verifyUrl} size={76} level="M" bgColor="#F1EEE5" fgColor="#101114" />
        </div>
      </div>

      <div className="mt-4 divide-y divide-[#F1EEE5]/10 rounded-xl border border-[#F1EEE5]/10 bg-[#101114] px-3.5">
        {team.members.map((m, idx) => (
          <div key={idx} className="flex items-center justify-between py-2.5 text-xs">
            <div>
              <span className="font-medium text-[#F1EEE5]">{m.participant.fullName}</span>
              <span className="ml-2 rounded bg-[#F1EEE5]/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#8E929B]">
                {m.role}
              </span>
            </div>
            <span className="font-mono-tech font-bold text-[#FFF21A]">
              {m.participant.participantId?.code || 'PENDING'}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tech text-[11px] text-[#8E929B]">
          {config?.hackathonName || '[OFFICIAL HACKATHON NAME]'} {config?.edition || ''}
        </span>
        <a
          href={`/api/id-cards/${pass.id}/pdf`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#596BFF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#435bff]"
        >
          <FileDown className="h-3.5 w-3.5" />
          Download Team Pass PDF
        </a>
      </div>
    </div>
  );
}
