export function ZeroOneLogo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-3">
      {/* Custom geometric 0-1 binary emblem */}
      <svg
        viewBox="0 0 44 36"
        className="h-9 w-11 shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="42"
          height="34"
          rx="9"
          fill={light ? '#171717' : 'rgba(255,255,255,0.06)'}
          stroke={light ? 'rgba(11,13,15,0.2)' : 'rgba(255,255,255,0.16)'}
          strokeWidth="1.2"
        />
        {/* "0" capsule */}
        <rect
          x="8"
          y="9"
          width="11"
          height="18"
          rx="5.5"
          fill="none"
          stroke="#F5F3EC"
          strokeWidth="2.6"
        />
        {/* Divider dot */}
        <circle cx="23.5" cy="18" r="1.6" fill="#596BFF" />
        {/* "1" architectural stroke */}
        <path
          d="M28.5 12.2L32 9.2V26.8M29 26.8H35"
          fill="none"
          stroke="#FFF21A"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!compact && (
        <div className="leading-none">
          <div
            className={`font-editorial text-sm font-extrabold tracking-tight sm:text-base ${
              light ? 'text-[#171717]' : 'text-[#F5F3EC]'
            }`}
          >
            ZERO<span className="text-[#FFF21A]">-</span>ONE
          </div>
          <div className="mt-0.5 font-mono-tech text-[9px] tracking-[0.18em] text-[#A6ABB1]">
            KEC // CSE (AI &amp; ML)
          </div>
        </div>
      )}
    </div>
  );
}
