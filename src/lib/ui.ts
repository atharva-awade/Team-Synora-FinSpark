import type { PolicyDecision, RiskTier, Severity } from "./types";

/* Static class maps so Tailwind can see every class at build time. */

export const TIER_CLASSES: Record<
  RiskTier,
  { text: string; bg: string; border: string; dot: string; solid: string; ring: string }
> = {
  trusted: {
    text: "text-trusted",
    bg: "bg-trusted/10",
    border: "border-trusted/30",
    dot: "bg-trusted",
    solid: "bg-trusted text-white",
    ring: "ring-trusted/40",
  },
  guarded: {
    text: "text-guarded",
    bg: "bg-guarded/10",
    border: "border-guarded/30",
    dot: "bg-guarded",
    solid: "bg-guarded text-white",
    ring: "ring-guarded/40",
  },
  elevated: {
    text: "text-elevated",
    bg: "bg-elevated/10",
    border: "border-elevated/30",
    dot: "bg-elevated",
    solid: "bg-elevated text-white",
    ring: "ring-elevated/40",
  },
  high: {
    text: "text-high",
    bg: "bg-high/10",
    border: "border-high/30",
    dot: "bg-high",
    solid: "bg-high text-white",
    ring: "ring-high/40",
  },
  critical: {
    text: "text-critical",
    bg: "bg-critical/10",
    border: "border-critical/40",
    dot: "bg-critical",
    solid: "bg-critical text-white",
    ring: "ring-critical/50",
  },
};

export const SEVERITY_TIER: Record<Severity, RiskTier> = {
  info: "trusted",
  low: "guarded",
  medium: "elevated",
  high: "high",
  critical: "critical",
};

export function tierColorVar(tier: RiskTier): string {
  return `var(--${tier})`;
}

export const DECISION_TIER: Record<PolicyDecision, RiskTier> = {
  allow: "trusted",
  monitor: "guarded",
  "step-up": "elevated",
  throttle: "high",
  freeze: "critical",
  revoke: "critical",
};
