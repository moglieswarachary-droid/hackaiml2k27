export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-14 sm:px-6">
      <div className="h-3 w-40 rounded bg-[#292D32]" />
      <div className="mt-4 h-10 w-80 max-w-full rounded-lg bg-[#1F1F1F] border border-white/8" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 rounded-2xl border border-white/8 bg-[#1F1F1F] p-6"
          >
            <div className="h-3 w-24 rounded bg-[#292D32]" />
            <div className="mt-5 h-6 w-3/4 rounded bg-[#292D32]" />
            <div className="mt-3 h-4 w-full rounded bg-white/5" />
            <div className="mt-2 h-4 w-2/3 rounded bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrackDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse px-4 py-16 sm:px-6">
      <div className="h-3 w-28 rounded bg-[#292D32]" />
      <div className="mt-5 h-10 w-72 max-w-full rounded-lg bg-[#1F1F1F]" />
      <div className="mt-3 h-5 w-full max-w-2xl rounded bg-[#1F1F1F]" />
      <div className="mt-10 space-y-5">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-44 rounded-2xl border border-white/10 bg-[#1F1F1F] p-6"
          >
            <div className="flex justify-between">
              <div className="h-3 w-20 rounded bg-[#292D32]" />
              <div className="h-5 w-24 rounded-full bg-[#292D32]" />
            </div>
            <div className="mt-4 h-6 w-2/3 rounded bg-[#292D32]" />
            <div className="mt-3 h-4 w-full rounded bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function VerifyCredentialSkeleton() {
  return (
    <div className="mx-auto max-w-lg animate-pulse px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-white/12 bg-[#1F1F1F] p-8">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-[#292D32]" />
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-[#292D32]" />
            <div className="h-5 w-48 rounded bg-[#292D32]" />
          </div>
        </div>
        <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-[#171717] p-5">
          <div className="h-4 w-full rounded bg-[#1F1F1F]" />
          <div className="h-4 w-5/6 rounded bg-[#1F1F1F]" />
          <div className="h-4 w-4/6 rounded bg-[#1F1F1F]" />
        </div>
      </div>
    </div>
  );
}
