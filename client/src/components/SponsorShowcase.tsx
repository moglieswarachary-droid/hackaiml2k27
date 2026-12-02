import { ExternalLink, HelpCircle } from 'lucide-react';

export interface SponsorItem {
  id: string;
  name: string;
  category: string;
  logoUrl: string | null;
  description: string | null;
  websiteUrl: string | null;
}

const TIER_CONFIG = [
  {
    key: 'GOLD PARTNERS',
    aliases: ['GOLD PARTNERS', 'GOLD', 'TITLE', 'PLATINUM'],
    accent: '#D4AF37',
    topRule: 'border-t-2 border-t-[#D4AF37]',
    surface: 'bg-[#0B0D0F] border border-white/10',
    badgeBg: 'text-[#F4D06F]',
    gridCols: 'grid-cols-1 sm:grid-cols-2',
    boxHeight: 'h-24 w-24',
    padding: 'p-8',
    placeholderCount: 2,
  },
  {
    key: 'SILVER PARTNERS',
    aliases: ['SILVER PARTNERS', 'SILVER'],
    accent: '#C0C7D1',
    topRule: 'border-t-2 border-t-[#C0C7D1]',
    surface: 'bg-[#0B0D0F]/70 border border-white/10',
    badgeBg: 'text-[#E2E8F0]',
    gridCols: 'grid-cols-1 sm:grid-cols-3',
    boxHeight: 'h-20 w-20',
    padding: 'p-6',
    placeholderCount: 3,
  },
  {
    key: 'BRONZE PARTNERS',
    aliases: ['BRONZE PARTNERS', 'BRONZE'],
    accent: '#CD7F32',
    topRule: 'border-t border-t-[#CD7F32]/70',
    surface: 'bg-white/[0.03] border border-white/8',
    badgeBg: 'text-[#E8A87C]',
    gridCols: 'grid-cols-2 sm:grid-cols-4',
    boxHeight: 'h-16 w-16',
    padding: 'p-5',
    placeholderCount: 4,
  },
  {
    key: 'ASSOCIATE PARTNERS',
    aliases: ['ASSOCIATE PARTNERS', 'ASSOCIATE', 'COMMUNITY'],
    accent: '#596BFF',
    topRule: 'border-t border-t-[#596BFF]/60',
    surface: 'bg-transparent border border-white/10',
    badgeBg: 'text-[#9CB0FF]',
    gridCols: 'grid-cols-2 sm:grid-cols-4',
    boxHeight: 'h-14 w-14',
    padding: 'p-5',
    placeholderCount: 4,
  },
];

export function SponsorShowcase({ sponsors }: { sponsors: SponsorItem[] }) {
  return (
    <div className="space-y-14">
      {TIER_CONFIG.map((tier) => {
        const matched = sponsors.filter((s) =>
          tier.aliases.includes(s.category.toUpperCase())
        );

        return (
          <div key={tier.key} className="space-y-5">
            <div className="flex items-center gap-4">
              <span
                className={`font-mono-tech text-[11px] font-semibold tracking-[0.2em] ${tier.badgeBg}`}
              >
                {tier.key}
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className={`grid gap-4 ${tier.gridCols}`}>
              {matched.length > 0
                ? matched.map((s) => (
                    <div
                      key={s.id}
                      className={`flex flex-col items-center justify-between rounded-2xl text-center transition-colors hover:border-white/25 ${tier.surface} ${tier.topRule} ${tier.padding}`}
                    >
                      <div
                        className={`flex ${tier.boxHeight} items-center justify-center overflow-hidden rounded-2xl border border-white/12 bg-[#14171A] p-2.5`}
                      >
                        {s.logoUrl ? (
                          <img
                            src={s.logoUrl}
                            alt={s.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <HelpCircle className="h-7 w-7" style={{ color: tier.accent }} />
                        )}
                      </div>
                      <div className="mt-4">
                        <div className="font-display text-base font-semibold text-[#F5F3EC]">
                          {s.name}
                        </div>
                        {s.description && (
                          <p className="mt-1 text-xs text-[#A6ABB1]">{s.description}</p>
                        )}
                      </div>
                      {s.websiteUrl && (
                        <a
                          href={s.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#C6FF45] hover:underline"
                        >
                          Visit Partner <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))
                : Array.from({ length: tier.placeholderCount }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col items-center justify-center rounded-2xl text-center transition-colors hover:border-white/25 ${tier.surface} ${tier.topRule} ${tier.padding}`}
                    >
                      <div
                        className={`flex ${tier.boxHeight} items-center justify-center rounded-2xl border border-dashed border-white/18 bg-[#14171A]/70`}
                      >
                        <span
                          className="font-display text-2xl font-semibold"
                          style={{ color: tier.accent }}
                        >
                          ?
                        </span>
                      </div>
                      <div className="mt-4 font-mono-tech text-[10px] font-medium uppercase tracking-[0.16em] text-[#F5F3EC]/80">
                        {tier.key}
                      </div>
                      <div className="mt-1 text-xs text-[#A6ABB1]">Partner Slot Open</div>
                    </div>
                  ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
