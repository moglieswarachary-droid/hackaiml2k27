import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, CheckCircle2, QrCode, Search, ShieldAlert } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface ScanResult {
  status: string;
  message: string;
  checkedInAt?: string;
  participant?: {
    name: string;
    participantId: string | null;
    team: string | null;
    teamId?: string | null;
    college: string;
    registrationStatus: string;
    checkInStatus?: string;
  };
}

export function CheckInPage() {
  const [manualInput, setManualInput] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [recent, setRecent] = useState<
    Array<{
      id: string;
      checkedInAt: string;
      method: string;
      participant: { fullName: string; collegeName: string; participantId?: { code: string } | null };
      team?: { name: string } | null;
    }>
  >([]);
  const [totalCheckedIn, setTotalCheckedIn] = useState(0);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const loadRecent = useCallback(async () => {
    try {
      const res = await apiFetch<{ checkIns: typeof recent; totalCheckedIn: number }>(
        '/api/checkin/recent'
      );
      setRecent(res.checkIns);
      setTotalCheckedIn(res.totalCheckedIn);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadRecent();
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [loadRecent]);

  const submitScan = async (payload: { qrToken?: string; participantCode?: string; method: 'QR_SCAN' | 'MANUAL_ID' }) => {
    try {
      const res = await apiFetch<ScanResult>('/api/checkin/scan', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setResult(res);
      loadRecent();
    } catch (err) {
      const details = (err as { details?: ScanResult }).details;
      setResult(
        details || {
          status: 'INVALID',
          message: (err as Error).message,
        }
      );
    }
  };

  const toggleCamera = async () => {
    if (cameraActive) {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }
      setCameraActive(false);
      return;
    }
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          await scanner.stop();
          setCameraActive(false);
          await submitScan({ qrToken: decodedText, method: 'QR_SCAN' });
        },
        () => {}
      );
      setCameraActive(true);
    } catch {
      setResult({
        status: 'CAMERA_ERROR',
        message: 'Camera access unavailable. Use manual Participant ID or QR token lookup below.',
      });
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = manualInput.trim();
    if (!val) return;
    if (val.includes('/verify/') || val.length > 24) {
      await submitScan({ qrToken: val, method: 'QR_SCAN' });
    } else {
      await submitScan({ participantCode: val, method: 'MANUAL_ID' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono-tech text-xs uppercase tracking-widest text-[#596BFF]">
            Venue Operations
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            QR Check-In Desk
          </h1>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 font-mono-tech text-xs text-emerald-300">
          TOTAL CHECKED IN: {totalCheckedIn}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="lab-card-dark space-y-5 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <QrCode className="h-5 w-5 text-[#C6FF45]" /> Scanner & Manual Lookup
            </h2>
            <button
              type="button"
              onClick={toggleCamera}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF45] px-3.5 py-2 text-xs font-bold text-[#101114] hover:bg-[#b3eb36]"
            >
              {cameraActive ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              {cameraActive ? 'Stop Camera' : 'Start Camera Scan'}
            </button>
          </div>

          <div
            id="qr-reader"
            className={`overflow-hidden rounded-xl border border-white/10 bg-[#101114] ${
              cameraActive ? 'min-h-[260px]' : 'hidden'
            }`}
          />

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Enter Participant ID (e.g. KEC26-P-000001) or QR Token..."
                className="w-full rounded-xl border border-white/12 bg-[#101114] py-2.5 pl-9 pr-3 font-mono-tech text-xs text-white focus:border-[#596BFF] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#596BFF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#435bff]"
            >
              Verify & Check In
            </button>
          </form>

          {result && (
            <div
              className={`rounded-2xl border p-5 ${
                result.status === 'VALID_PARTICIPANT'
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {result.status === 'VALID_PARTICIPANT' ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-6 w-6 text-rose-400" />
                )}
                <div>
                  <div className="font-mono-tech text-xs font-bold text-white">
                    {result.status}
                  </div>
                  <div className="text-xs text-slate-300">{result.message}</div>
                </div>
              </div>
              {result.participant && (
                <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-200">
                  <div><strong>Name:</strong> {result.participant.name}</div>
                  <div><strong>Participant ID:</strong> <span className="font-mono-tech text-[#C6FF45]">{result.participant.participantId}</span></div>
                  <div><strong>Team:</strong> {result.participant.team || 'Individual'}</div>
                  <div><strong>College:</strong> {result.participant.college}</div>
                  <div><strong>Registration:</strong> {result.participant.registrationStatus}</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lab-card-dark rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-white">Recent Check-Ins</h2>
          <div className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto">
            {recent.length === 0 ? (
              <p className="text-xs text-slate-400">No check-ins recorded yet.</p>
            ) : (
              recent.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-[#101114] px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{c.participant.fullName}</div>
                    <div className="font-mono-tech text-[11px] text-[#596BFF]">
                      {c.participant.participantId?.code} • {c.team?.name || 'Individual'}
                    </div>
                  </div>
                  <div className="text-right font-mono-tech text-[10px] text-slate-400">
                    <div>{c.method}</div>
                    <div>{new Date(c.checkedInAt).toLocaleTimeString('en-IN')}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
