import { ArrowUpRight, Building2, MapPin, Navigation } from 'lucide-react';

export const AK_BLOCK_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Kuppam+Engineering+College+AK+Block+Kuppam+Andhra+Pradesh';

export function VenueSection() {
  return (
    <section className="border-b border-white/10 bg-[#E2A35B] py-20 text-[#F5F3EC]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <div className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-[#C6FF45]">
            Official Event Venue
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            AK BLOCK
          </h2>
          <p className="mt-2 font-display text-lg font-medium text-[#F5F3EC]/90">
            Kuppam Engineering College
          </p>
          <p className="mt-1 text-sm text-[#A6ABB1]">Kuppam, Andhra Pradesh, India</p>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#A6ABB1]">
            All check-in desks, hacking bays, mentoring checkpoints, and final jury presentations take place inside AK BLOCK at Kuppam Engineering College.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={AK_BLOCK_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F5F3EC] px-5 py-3 text-sm font-semibold text-[#0B0D0F] transition hover:bg-[#C6FF45]"
            >
              <Navigation className="h-4 w-4" />
              Directions on Google Maps
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <div className="glass-frosted relative overflow-hidden rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#596BFF]/20 text-[#596BFF]">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#C6FF45]">
                    Campus Schematic
                  </div>
                  <div className="font-display text-base font-semibold text-[#F5F3EC]">
                    AK BLOCK • KEC Campus
                  </div>
                </div>
              </div>
              <span className="rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 font-mono-tech text-[10px] text-[#A6ABB1]">
                ON-SITE
              </span>
            </div>

            {/* Architectural Vector Blueprint Schematic */}
            <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#D19149] p-4 zo-grid-dark">
              <svg
                viewBox="0 0 420 150"
                className="h-36 w-full"
                aria-label="AK Block architectural blueprint schematic"
              >
                <rect x="24" y="24" width="372" height="102" rx="4" fill="none" stroke="rgba(245,243,236,0.18)" strokeWidth="1" strokeDasharray="4 4" />
                {/* Main AK Block Wings */}
                <rect x="48" y="40" width="130" height="70" rx="3" fill="#0B0D0F" stroke="#596BFF" strokeWidth="1.4" />
                <rect x="192" y="40" width="90" height="70" rx="3" fill="#0B0D0F" stroke="rgba(245,243,236,0.35)" strokeWidth="1.2" />
                <rect x="296" y="40" width="76" height="70" rx="3" fill="#0B0D0F" stroke="#C6FF45" strokeWidth="1.4" />
                {/* Labels */}
                <text x="113" y="72" textAnchor="middle" fill="#F5F3EC" fontSize="9" fontFamily="monospace">HACKING BAYS</text>
                <text x="113" y="86" textAnchor="middle" fill="#A6ABB1" fontSize="7" fontFamily="monospace">CSE (AI &amp; ML)</text>
                <text x="237" y="72" textAnchor="middle" fill="#F5F3EC" fontSize="9" fontFamily="monospace">CHECK-IN</text>
                <text x="237" y="86" textAnchor="middle" fill="#A6ABB1" fontSize="7" fontFamily="monospace">QR DESK</text>
                <text x="334" y="72" textAnchor="middle" fill="#C6FF45" fontSize="9" fontFamily="monospace">JURY</text>
                <text x="334" y="86" textAnchor="middle" fill="#A6ABB1" fontSize="7" fontFamily="monospace">STAGE</text>
              </svg>

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#A6ABB1]">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C6FF45]" />
                  <span>Kuppam Engineering College, Kuppam, AP</span>
                </div>
                <a
                  href={AK_BLOCK_MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tech font-semibold text-[#C6FF45] hover:underline"
                >
                  OPEN MAP →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
