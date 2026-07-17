"use client";

import { motion } from "framer-motion";
import { Play, ShieldCheck, RotateCcw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { fmtClock, fmtDate } from "@/lib/format";
import { LiveDot } from "@/components/ui/primitives";

export function Topbar() {
  const now = useAppStore((s) => s.now);
  const attackRunning = useAppStore((s) => s.attackRunning);
  const attackStep = useAppStore((s) => s.attackStep);
  const setAttackRunning = useAppStore((s) => s.setAttackRunning);
  const resetWorld = useAppStore((s) => s.resetWorld);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-canvas/70 px-4 backdrop-blur-xl lg:px-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-panel-2 px-2.5 py-1.5">
          <LiveDot tier="trusted" />
          <span className="mono text-xs text-muted">MONITORING</span>
        </div>
        <div className="hidden items-center gap-2 rounded-lg border border-quantum/25 bg-quantum/10 px-2.5 py-1.5 text-quantum sm:flex">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span className="mono text-[11px] font-medium">PQC · ML-DSA-65 / ML-KEM-768</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right md:block">
          <div className="mono text-sm font-medium tabular text-fg">{now ? fmtClock(now) : "--:--"}</div>
          <div className="text-[10px] text-faint">{now ? fmtDate(now) : ""}</div>
        </div>

        {attackStep > 0 && (
          <button
            onClick={resetWorld}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-3 text-xs font-medium text-muted transition-colors hover:text-fg"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setAttackRunning(!attackRunning)}
          className="relative flex h-9 items-center gap-2 overflow-hidden rounded-lg px-4 text-xs font-semibold text-white shadow-md"
          style={{ background: "linear-gradient(100deg, var(--brand-2), var(--brand-3))" }}
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          {attackStep > 0 ? "Demo Director" : "Simulate Insider Attack"}
        </motion.button>

        <ThemeToggle />
      </div>
    </header>
  );
}
