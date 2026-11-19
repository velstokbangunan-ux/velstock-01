export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="vsGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4C86EA" />
          <stop offset="1" stopColor="#173B78" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#vsGrad)" />
      <path d="M11 12l9 17 9-17" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 34h12" stroke="#A9C4F7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
