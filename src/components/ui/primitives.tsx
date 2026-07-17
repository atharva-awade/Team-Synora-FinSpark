import { cn } from "@/lib/cn";
import { TIER_CLASSES } from "@/lib/ui";
import type { RiskTier } from "@/lib/types";
import type { ReactNode } from "react";

export function Panel({
  className,
  children,
  glow,
}: {
  className?: string;
  children: ReactNode;
  glow?: boolean;
}) {
  return (
    <div
      className={cn("panel relative overflow-hidden", className)}
      style={glow ? { boxShadow: "var(--glow)" } : undefined}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  right,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && (
          <div className="mono text-[10px] font-medium uppercase tracking-[0.22em] text-faint">
            {eyebrow}
          </div>
        )}
        <h2 className="text-sm font-semibold text-fg">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function LiveDot({ tier = "trusted", pulse = true }: { tier?: RiskTier; pulse?: boolean }) {
  return (
    <span className="relative inline-flex h-2 w-2">
      {pulse && (
        <span
          className={cn("absolute inline-flex h-full w-full rounded-full opacity-60 animate-pulse-dot", TIER_CLASSES[tier].dot)}
        />
      )}
      <span className={cn("relative inline-flex h-2 w-2 rounded-full", TIER_CLASSES[tier].dot)} />
    </span>
  );
}

export function TierBadge({ tier, label, className }: { tier: RiskTier; label: string; className?: string }) {
  const c = TIER_CLASSES[tier];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        c.bg,
        c.border,
        c.text,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} />
      {label}
    </span>
  );
}

export function Badge({
  children,
  className,
  tone = "neutral",
}: {
  children: ReactNode;
  className?: string;
  tone?: "neutral" | "brand" | "quantum" | "accent";
}) {
  const tones = {
    neutral: "bg-panel-2 border-border text-muted",
    brand: "bg-brand/10 border-brand/30 text-brand",
    quantum: "bg-quantum/10 border-quantum/30 text-quantum",
    accent: "bg-accent/10 border-accent/30 text-accent",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-border", className)} />;
}

export function Stat({
  label,
  value,
  sub,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-panel-2 px-4 py-3", className)}>
      <div className="mono text-[10px] uppercase tracking-widest text-faint">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular text-fg">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function KeyCap({ children }: { children: ReactNode }) {
  return (
    <kbd className="mono inline-flex min-w-[1.4rem] items-center justify-center rounded-md border border-border-strong bg-panel-2 px-1.5 py-0.5 text-[11px] text-muted shadow-sm">
      {children}
    </kbd>
  );
}
