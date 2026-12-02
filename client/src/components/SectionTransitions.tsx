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
    <div className="relative overflow-hidden border-y border-white/10 bg-[#330D20] py-3.5 text-[#F5F3EC]">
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
          className="fill-[#240916] [.theme-light_&]:fill-[#E5E0D3]"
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

/* 1. 02 Why Participate (#0B0D0F) -> 04 Official Challenges (#330D20) */
export function CyberCircuitBridge() {
  return (
    <div
      className="relative overflow-hidden bg-[#240916] text-[#F5F3EC] [.theme-light_&]:bg-[#EAE6DC] [.theme-light_&]:text-[#0B0D0F]"
      aria-hidden="true"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-2 pt-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#A6ABB1] [.theme-light_&]:text-[#292D32]/70 sm:px-6">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#596BFF]" />
          NEURAL BUS // PS-01 • PS-02 • PS-03
        </span>
        <span className="hidden sm:inline">CHALLENGE SPECIFICATION LAYER</span>
      </div>
      <div className="relative h-12 w-full sm:h-14">
        <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="block h-full w-full">
          <path
            d="M0,56 L0,28 L240,28 L268,12 L520,12 L548,28 L892,28 L920,12 L1172,12 L1200,28 L1440,28 L1440,56 Z"
            className="fill-[#330D20] [.theme-light_&]:fill-[#DFDAD0]"
          />
          <polyline
            points="0,28 240,28 268,12 520,12 548,28 892,28 920,12 1172,12 1200,28 1440,28"
            fill="none"
            stroke="#C6FF45"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />
          <circle cx="268" cy="12" r="3" fill="#C6FF45" />
          <circle cx="548" cy="28" r="3" fill="#596BFF" />
          <circle cx="920" cy="12" r="3" fill="#C6FF45" />
          <circle cx="1200" cy="28" r="3" fill="#596BFF" />
        </svg>
        <motion.div
          className="pointer-events-none absolute top-[11px] h-[3px] w-24 rounded-full bg-gradient-to-r from-transparent via-[#C6FF45] to-transparent"
          animate={{ x: ['-10%', '110%'] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    </div>
  );
}

/* 2. 04 Official Challenges (#330D20) -> 05 Execution Roadmap (#F5F3EC) */
export function WaveHorizonTransition() {
  return (
    <div className="relative overflow-hidden bg-[#330D20] [.theme-light_&]:bg-[#DFDAD0]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-1 pt-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#A6ABB1] sm:px-6">
        <span>24H SPRINT // JAN 27–28</span>
        <span className="text-[#C6FF45]">EXECUTION TIMELINE ↓</span>
      </div>
      <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="block h-11 w-full sm:h-14">
        <path
          d="M0,36 C240,6 480,62 720,32 C960,2 1200,58 1440,26 L1440,64 L0,64 Z"
          fill="#596BFF"
          fillOpacity="0.22"
        />
        <path
          d="M0,44 C280,14 520,64 800,36 C1060,10 1260,52 1440,34 L1440,64 L0,64 Z"
          className="fill-[#F5F3EC] [.theme-light_&]:fill-[#F5F3EC]"
        />
        <path
          d="M0,44 C280,14 520,64 800,36 C1060,10 1260,52 1440,34"
          fill="none"
          stroke="#C6FF45"
          strokeWidth="1.75"
          strokeOpacity="0.75"
        />
      </svg>
    </div>
  );
}

/* 3. 05 Execution Roadmap (#F5F3EC) -> 06 Awards & Recognition (#0B0D0F) */
export function PrismChevronDivider() {
  return (
    <div className="relative overflow-hidden bg-[#F5F3EC] [.theme-light_&]:bg-[#EAE6DC]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-2 pt-1 font-mono-tech text-[10px] tracking-[0.22em] text-[#292D32]/65 sm:px-6">
        <span>JURY EVALUATION STAGE</span>
        <span className="hidden sm:inline">MERIT &amp; INCUBATION PODIUM</span>
      </div>
      <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="block h-10 w-full sm:h-14">
        <polygon
          points="0,56 0,24 360,44 720,8 1080,44 1440,24 1440,56"
          className="fill-[#240916] [.theme-light_&]:fill-[#DFDAD0]"
        />
        <polyline
          points="0,24 360,44 720,8 1080,44 1440,24"
          fill="none"
          stroke="#C6FF45"
          strokeWidth="1.5"
          strokeOpacity="0.7"
        />
        <polygon points="720,4 726,12 720,20 714,12" fill="#C6FF45" />
      </svg>
    </div>
  );
}

/* 4. 06 Awards & Recognition (#0B0D0F) -> 07 Automated Credentials (#F5F3EC) */
export function BarcodeScannerSeam() {
  return (
    <div
      className="relative overflow-hidden border-y border-white/10 bg-[#240916] py-3 text-[#F5F3EC] [.theme-light_&]:bg-[#DFDAD0] [.theme-light_&]:text-[#0B0D0F]"
      aria-hidden="true"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3 font-mono-tech text-[10px] tracking-[0.2em]">
          <span className="rounded border border-[#C6FF45]/40 bg-[#C6FF45]/10 px-2 py-0.5 text-[#C6FF45] [.theme-light_&]:border-[#0B0D0F]/30 [.theme-light_&]:text-[#0B0D0F]">
            HMAC-SHA256
          </span>
          <span className="hidden text-[#A6ABB1] sm:inline [.theme-light_&]:text-[#292D32]">
            QR IDENTITY VERIFICATION PROTOCOL
          </span>
        </div>
        <div className="flex h-5 flex-1 items-center justify-center gap-[3px] overflow-hidden opacity-45">
          {Array.from({ length: 42 }).map((_, i) => (
            <span
              key={i}
              className="inline-block h-full bg-current"
              style={{ width: i % 5 === 0 ? '3px' : i % 2 === 0 ? '1px' : '2px' }}
            />
          ))}
        </div>
        <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#C6FF45] [.theme-light_&]:text-[#596BFF]">
          PASS_READY
        </span>
      </div>
      <motion.div
        className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#C6FF45]/35 to-transparent"
        animate={{ x: ['-10%', '1200%'] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* 5. 07 Automated Credentials (#F5F3EC) -> Venue AK BLOCK (#0B0D0F) */
export function CampusRadarTransition() {
  return (
    <div className="relative overflow-hidden bg-[#F5F3EC] [.theme-light_&]:bg-[#EAE6DC]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-2 pt-1 font-mono-tech text-[10px] tracking-[0.22em] text-[#292D32]/70 sm:px-6">
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#596BFF] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#596BFF]" />
          </span>
          12.7654° N, 78.3489° E
        </span>
        <span className="hidden sm:inline">WAYPOINT // AK BLOCK CAMPUS</span>
      </div>
      <svg viewBox="0 0 1440 52" preserveAspectRatio="none" className="block h-10 w-full sm:h-12">
        <path
          d="M0,52 L0,34 Q720,-8 1440,34 L1440,52 Z"
          className="fill-[#240916] [.theme-light_&]:fill-[#DFDAD0]"
        />
        <path
          d="M0,34 Q720,-8 1440,34"
          fill="none"
          stroke="#596BFF"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          strokeOpacity="0.85"
        />
      </svg>
    </div>
  );
}

/* 6. Venue AK BLOCK (#0B0D0F) -> 08 Official Sponsorship Tiers (#330D20) */
export function GoldAllianceRibbon() {
  return (
    <div
      className="relative overflow-hidden bg-[#240916] pt-3 [.theme-light_&]:bg-[#DFDAD0]"
      aria-hidden="true"
    >
      {/* Dual-Orbit Horizon & Shimmering Crown Divider */}
      <div className="relative h-14 w-full sm:h-16">
        <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="block h-full w-full">
          <defs>
            <linearGradient id="goldOrbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#FBBF24" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#C6FF45" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#FBBF24" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path
            d="M0,64 L0,46 Q720,4 1440,46 L1440,64 Z"
            className="fill-[#330D20] [.theme-light_&]:fill-[#EAE6DC]"
          />
          <path
            d="M0,46 Q720,4 1440,46"
            fill="none"
            stroke="url(#goldOrbitGrad)"
            strokeWidth="2"
          />
          <path
            d="M0,54 Q720,16 1440,54"
            fill="none"
            stroke="#FBBF24"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle cx="360" cy="31" r="2.5" fill="#FBBF24" />
          <circle cx="1080" cy="31" r="2.5" fill="#FBBF24" />
        </svg>

        {/* Animated orbital shimmer pulse */}
        <motion.div
          className="pointer-events-none absolute top-[22px] h-[3px] w-28 rounded-full bg-gradient-to-r from-transparent via-amber-300 to-transparent"
          animate={{ x: ['-15%', '115%'] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Centered floating glass badge */}
        <div className="pointer-events-none absolute inset-x-0 top-1.5 flex justify-center px-4">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/35 bg-[#330D20]/90 px-4 py-1 font-mono-tech text-[10px] tracking-[0.22em] text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.16)] backdrop-blur-md [.theme-light_&]:border-amber-600/35 [.theme-light_&]:bg-[#F5F3EC]/95 [.theme-light_&]:text-amber-800">
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C6FF45] [.theme-light_&]:bg-amber-600" />
            <span>ECOSYSTEM PARTNERS • 04 TIERS</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C6FF45] [.theme-light_&]:bg-amber-600" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* 7. 08 Official Sponsorship Tiers (#330D20) -> 09 Leadership (#F5F3EC) */
export function DiagonalSlantCut() {
  return (
    <div className="relative overflow-hidden bg-[#330D20] [.theme-light_&]:bg-[#DFDAD0]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pb-1 pt-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#A6ABB1] sm:px-6">
        <span>KEC // CSE (AI &amp; ML)</span>
        <span className="hidden sm:inline text-[#C6FF45]">ORGANIZING CORE ↓</span>
      </div>
      <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="block h-9 w-full sm:h-12">
        <polygon points="0,48 1440,6 1440,48" className="fill-[#F5F3EC]" />
        <line x1="0" y1="48" x2="1440" y2="6" stroke="#596BFF" strokeWidth="2" strokeOpacity="0.7" />
        <line x1="0" y1="44" x2="540" y2="28" stroke="#C6FF45" strokeWidth="2" strokeOpacity="0.8" />
      </svg>
    </div>
  );
}

/* 8. 09 Leadership (#F5F3EC) -> 10 Knowledge Base (#0B0D0F) */
export function TerminalCommandSeam() {
  return (
    <div
      className="relative overflow-hidden border-t border-[#0B0D0F]/10 bg-[#240916] py-3.5 text-[#F5F3EC] [.theme-light_&]:bg-[#DFDAD0] [.theme-light_&]:text-[#0B0D0F]"
      aria-hidden="true"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 font-mono-tech text-[11px] sm:px-6">
        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
          <span className="text-[#C6FF45] [.theme-light_&]:text-[#596BFF]">root@zero-one:~$</span>
          <span className="text-[#A6ABB1] [.theme-light_&]:text-[#292D32]">
            zero-one --help --rules --venue --faq
          </span>
          <motion.span
            className="inline-block h-3.5 w-2 bg-[#C6FF45] [.theme-light_&]:bg-[#596BFF]"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        </div>
        <span className="hidden shrink-0 text-[10px] tracking-[0.2em] text-[#A6ABB1] sm:inline [.theme-light_&]:text-[#292D32]">
          KNOWLEDGE_BASE // 10
        </span>
      </div>
    </div>
  );
}
