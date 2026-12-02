import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { VerifyCredentialSkeleton } from '../components/PageSkeleton';
import { apiFetch } from '../lib/api';

interface VerifyResult {
  valid: boolean;
  type?: 'INDIVIDUAL_ID' | 'TEAM_PASS';
  status: string;
  cardNumber?: string;
  participantName?: string;
  participantId?: string | null;
  teamName?: string | null;
  teamId?: string | null;
  role?: string;
  registrationStatus?: string;
  eventEdition?: string;
  hackathonName?: string;
  trackName?: string | null;
  members?: Array<{ name: string; participantId: string | null; role: string }>;
  message?: string;
}

export function VerifyPage() {
  const { token } = useParams();
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<VerifyResult>(`/api/verify/${token}`)
      .then((data) => setResult(data))
      .catch((err) =>
        setResult({
          valid: false,
          status: err.details?.status || 'INVALID',
          message: err.message || 'Verification failed.',
        })
      )
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return <VerifyCredentialSkeleton />;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-[#F1EEE5]/15 bg-[#16181D] p-8 text-[#F1EEE5]">
        {result?.valid ? (
          <>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C6FF45] text-[#101114]">
                {result.type === 'TEAM_PASS' ? (
                  <Users className="h-6 w-6" />
                ) : (
                  <ShieldCheck className="h-6 w-6" />
                )}
              </div>
              <div>
                <div className="font-mono-tech text-xs font-bold tracking-wider text-[#C6FF45]">
                  VALID CREDENTIAL
                </div>
                <h1 className="font-editorial text-xl font-bold text-[#F1EEE5]">
                  {result.hackathonName} ({result.eventEdition})
                </h1>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-[#F1EEE5]/10 bg-[#101114] p-5 text-sm">
              {result.type === 'INDIVIDUAL_ID' ? (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8E929B]">Participant Name</span>
                    <span className="font-semibold text-[#F1EEE5]">{result.participantName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8E929B]">Participant ID</span>
                    <span className="font-mono-tech font-bold text-[#C6FF45]">
                      {result.participantId}
                    </span>
                  </div>
                  {result.teamName && (
                    <div className="flex justify-between gap-2">
                      <span className="text-[#8E929B]">Team</span>
                      <span className="font-medium text-[#596BFF]">{result.teamName}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8E929B]">Team Name</span>
                    <span className="font-semibold text-[#F1EEE5]">{result.teamName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8E929B]">Team ID</span>
                    <span className="font-mono-tech font-bold text-[#C6FF45]">
                      {result.teamId}
                    </span>
                  </div>
                  {result.members && (
                    <div className="border-t border-[#F1EEE5]/10 pt-2">
                      <div className="mb-1 text-xs text-[#8E929B]">Verified Members</div>
                      {result.members.map((m, i) => (
                        <div key={i} className="flex justify-between py-0.5 text-xs">
                          <span className="text-[#F1EEE5]">{m.name}</span>
                          <span className="font-mono-tech text-[#C6FF45]">{m.participantId}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between gap-2 border-t border-[#F1EEE5]/10 pt-2.5">
                <span className="text-[#8E929B]">Registration Status</span>
                <span className="font-mono-tech text-[#C6FF45]">{result.registrationStatus}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8E929B]">Validity Status</span>
                <span className="font-mono-tech text-[#C6FF45]">{result.status}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <div className="mt-4 font-mono-tech text-xs font-bold tracking-wider text-rose-400">
              {result?.status || 'INVALID'}
            </div>
            <h1 className="mt-1 font-editorial text-2xl font-bold text-[#F1EEE5]">
              Verification Failed
            </h1>
            <p className="mt-2 text-sm text-[#8E929B]">
              {result?.message || 'This QR code is invalid, forged, or has been revoked.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
