"use client";

import { motion } from "framer-motion";
import type { RiskFactor } from "@/lib/types";
import { cn } from "@/lib/cn";

/** Explainable factor-by-factor breakdown of a trust score. */
export function TrustBreakdown({ factors }: { factors: RiskFactor[] }) {
  const ordered = [...factors].sort((a, b) => b.contribution - a.contribution);
  return (
    <div className="space-y-3">
      {ordered.map((f, i) => {
        const pct = Math.min(100, (f.contribution / f.weight) * 100);
        const active = f.contribution > 0.5;
        return (
          <motion.div
            key={f.key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div className="flex items-center justify-between text-[12px]">
              <span className={cn("font-medium", active ? "text-fg" : "text-muted")}>{f.label}</span>
              <span className={cn("mono tabular", active ? "text-high" : "text-faint")}>
                {f.contribution > 0 ? `−${f.contribution.toFixed(1)}` : "0"}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <motion.div
                className={cn("h-full rounded-full", active ? "bg-high" : "bg-trusted/50")}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">{f.explanation}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
