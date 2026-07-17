"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { RiskTier } from "@/lib/types";
import { tierColorVar } from "@/lib/ui";
import { AnimatedNumber } from "./ticker";

const ARC = 66.67; // 240° of a pathLength-100 circle

export function TrustGauge({
  value,
  tier,
  size = 180,
  stroke = 12,
  label = "TRUST",
  className,
}: {
  value: number;
  tier: RiskTier;
  size?: number;
  stroke?: number;
  label?: string;
  className?: string;
}) {
  const r = 50 - stroke / 2;
  const color = tierColorVar(tier);
  const progress = (value / 100) * ARC;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-[150deg]">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${ARC} 100`}
        />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${progress} 100`}
          initial={false}
          animate={{ strokeDasharray: `${progress} 100`, stroke: color }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <AnimatedNumber value={value} className="text-4xl font-bold text-fg" />
        <div className="mono mt-0.5 text-[10px] uppercase tracking-[0.22em] text-faint">{label}</div>
      </div>
    </div>
  );
}

export function MiniMeter({ value, tier }: { value: number; tier: RiskTier }) {
  const color = tierColorVar(tier);
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={false}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}
