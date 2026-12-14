export function Logo({ className = '', dark = false }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill="#2555E8" />
        <path
          d="M11 24.5L16.5 11.5L25.5 14.5L18.5 19.5L16.5 25.5L11 24.5Z"
          fill="#FFD84D"
        />
        <circle cx="24" cy="12" r="2.5" fill="#FFFFFF" />
      </svg>
      <div className="flex items-baseline gap-1">
        <span
          className={`text-xl font-extrabold tracking-tight font-[var(--font-heading)] ${
            dark ? 'text-white' : 'text-[#172554]'
          }`}
        >
          PathPilot
        </span>
        <span className="text-xs font-bold px-1.5 py-0.5 rounded-md bg-[#FFD84D] text-[#172554]">
          AI
        </span>
      </div>
    </div>
  );
}
