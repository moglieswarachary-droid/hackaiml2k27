import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Terminal } from 'lucide-react';
import { TrackDetailSkeleton } from '../components/PageSkeleton';
import { apiFetch } from '../lib/api';

interface TrackDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  problems: Array<{
    id: string;
    code: string;
    title: string;
    difficulty: string;
    description: string;
    requirements: string;
    expectedOutcomes: string;
  }>;
}

export function TrackDetailPage() {
  const { slug } = useParams();
  const [track, setTrack] = useState<TrackDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ track: TrackDetail }>(`/api/public/tracks/${slug}`)
      .then((r) => setTrack(r.track))
      .catch(() => setTrack(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <TrackDetailSkeleton />;
  }
  if (!track) {
    return <div className="mx-auto max-w-5xl px-4 py-20 text-slate-400">Track not found.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <Link to="/tracks" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all tracks
      </Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-white">{track.name}</h1>
      <p className="mt-3 text-base text-slate-300">{track.description}</p>

      <div className="mt-10 space-y-5">
        <h2 className="font-display text-xl font-bold text-white">
          Problem Statements ({track.problems.length})
        </h2>
        {track.problems.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#16181D] p-8 text-sm text-slate-400">
            Problem statements for this track will be published by the organizing committee.
          </div>
        ) : (
          track.problems.map((p) => (
            <div key={p.id} className="lab-card-dark rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#596BFF]">
                  <Terminal className="h-3.5 w-3.5" />
                  {p.code}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono-tech text-[11px] text-amber-300">
                  {p.difficulty}
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl font-bold text-white">{p.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{p.description}</p>
              <div className="mt-4 grid gap-4 border-t border-white/8 pt-4 sm:grid-cols-2 text-xs">
                <div>
                  <div className="font-semibold text-white">Requirements</div>
                  <p className="mt-1 text-slate-400">{p.requirements}</p>
                </div>
                <div>
                  <div className="font-semibold text-white">Expected Outcomes</div>
                  <p className="mt-1 text-slate-400">{p.expectedOutcomes}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
