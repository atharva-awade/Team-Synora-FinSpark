import { cn } from "@/lib/cn";

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="prahari-g" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--brand-2)" />
          <stop offset="0.55" stopColor="var(--brand-3)" />
          <stop offset="1" stopColor="var(--quantum)" />
        </linearGradient>
      </defs>
      {/* shield */}
      <path
        d="M24 3.5 6.5 10.2v12.1c0 10.6 7.2 18.2 17.5 22.2 10.3-4 17.5-11.6 17.5-22.2V10.2L24 3.5Z"
        stroke="url(#prahari-g)"
        strokeWidth="2.4"
        fill="color-mix(in srgb, var(--brand) 8%, transparent)"
      />
      {/* sentinel eye */}
      <ellipse cx="24" cy="22" rx="12" ry="8" stroke="url(#prahari-g)" strokeWidth="2" fill="none" />
      <circle cx="24" cy="22" r="4.2" fill="url(#prahari-g)" />
      <circle cx="24" cy="22" r="1.6" fill="var(--panel)" />
      {/* scan line */}
      <path d="M12 33.5h24" stroke="url(#prahari-g)" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <div className="leading-none">
        <div className="text-[15px] font-bold tracking-tight text-fg">
          PRAHARI
        </div>
        <div className="mono text-[9px] uppercase tracking-[0.28em] text-faint">Sentinel</div>
      </div>
    </div>
  );
}
