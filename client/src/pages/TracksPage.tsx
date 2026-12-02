import { TrackCard } from '../components/TrackCard';
import { useEvent } from '../context/EventContext';

export function TracksPage() {
  const { tracks } = useEvent();

  return (
    <div className="bg-[#F5F3EC] text-[#0B0D0F] zo-grid-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#596BFF]">
          Domain Architecture // {tracks.length} Tracks
        </div>
        <h1 className="mt-2 font-editorial text-4xl font-extrabold tracking-tight sm:text-5xl">
          Innovation Tracks
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#5A5E66]">
          Select a technical domain that aligns with your team&apos;s engineering strengths and explore its published challenges.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {tracks.map((track, idx) => (
            <TrackCard key={track.id} track={track} index={idx} featured={idx === 0 || idx === 6} />
          ))}
        </div>
      </div>
    </div>
  );
}
