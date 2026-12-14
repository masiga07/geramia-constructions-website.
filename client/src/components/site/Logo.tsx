
type LogoProps = {
  className?: string;
  compact?: boolean;
};

export function Logo({ className = "", compact = false }: LogoProps) {
  return (
    <span
      className={`geramia-logo-background flex items-center gap-3 rounded-[14px] bg-[#071426] px-4 py-3 ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        className="h-10 w-10 shrink-0"
        fill="none"
        strokeLinejoin="miter"
        aria-hidden="true"
      >
        <path
          d="M56.2 18 L32 4 L7.8 18 L7.8 46 L32 60 L56.2 46 L56.2 33 L37 33"
          stroke="currentColor"
          strokeWidth="5"
          className="text-glacier"
        />
        <path
          d="M17 26 L32 13 L47 26"
          stroke="currentColor"
          strokeWidth="4.5"
          className="text-lemon"
        />
        <path
          d="M19 47H26M30 47H37M41 47H48"
          stroke="currentColor"
          strokeWidth="3.5"
          className="text-lemon"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-bold uppercase tracking-[0.16em] text-glacier-soft">
          Geramia
        </span>
        <span className="mt-1.5 block h-[2px] w-8 bg-lemon" />
        {!compact && (
          <span className="mt-1.5 font-mono text-[0.55rem] uppercase tracking-[0.26em] text-glacier/70">
            Construction Ltd
          </span>
        )}
      </span>
    </span>
  );
}
