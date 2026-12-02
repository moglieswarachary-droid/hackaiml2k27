import { motion } from 'framer-motion';

const TICKER_ITEMS = [
  'ZERO-ONE HACKATHON',
  'BEYOND THE BINARY.',
  'JANUARY 27–28, 2027',
  'AK BLOCK • KUPPAM ENGINEERING COLLEGE',
  'DEPARTMENT OF CSE (AI & ML)',
  'NATIONAL LEVEL HACKATHON',
];

export function ConferenceMarquee() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-[#14171A] py-3.5 text-[#F5F3EC]">
      <motion.div
        className="flex w-max items-center gap-8 whitespace-nowrap font-mono-tech text-[11px] font-medium uppercase tracking-[0.22em]"
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {repeated.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-8">
            <span>{item}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF45]" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function IvoryToObsidianTransition() {
  return (
    <div className="relative bg-[#F5F3EC] text-[#0B0D0F]" aria-hidden="true">
      {/* Precision architectural stepped/chamfered transition */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-3 font-mono-tech text-[10px] tracking-[0.22em] text-[#292D32]/60 sm:px-6">
        <span>01001011 // KEC</span>
        <span className="hidden sm:inline">THE FUTURE IS COMPUTED</span>
        <span>SEC 02 →</span>
      </div>
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="block h-8 w-full sm:h-12"
      >
        <polygon
          points="0,48 0,18 320,18 356,48 1084,48 1120,18 1440,18 1440,48"
          className="fill-[#0B0D0F] [.theme-light_&]:fill-[#E5E0D3]"
        />
        <line
          x1="356"
          y1="47"
          x2="1084"
          y2="47"
          stroke="#C6FF45"
          strokeWidth="2"
          strokeOpacity="0.65"
        />
      </svg>
    </div>
  );
}
