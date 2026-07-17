"use client";

import { motion } from "framer-motion";
import { Activity, ShieldAlert, Users, Zap } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TrustGauge } from "@/components/ui/gauge";
import { AnimatedNumber } from "@/components/ui/ticker";
import { Panel } from "@/components/ui/primitives";
import { tierFor, TIER_META } from "@/lib/trust-engine";
import { TIER_CLASSES } from "@/lib/ui";
import type { RiskTier } from "@/lib/types";
import { cn } from "@/lib/cn";

const TIER_ORDER: RiskTier[] = ["trusted", "guarded", "elevated", "high", "critical"];

export function RiskOverview() {
  const sessions = useAppStore((s) => s.sessions);
  const alerts = useAppStore((s) => s.alerts);
  const active = sessions.filter((s) => s.status !== "ended" && s.status !== "revoked");
  const pool = active.length ? active : sessions;

  const avgTrust = pool.length ? Math.round(pool.reduce((a, s) => a + s.trust, 0) / pool.length) : 100;
  const fleetTier = tierFor(avgTrust);
  const worst = pool.reduce<RiskTier>((w, s) => (rank(s.tier) > rank(w) ? s.tier : w), "trusted");

  const counts = TIER_ORDER.map((t) => ({ tier: t, n: sessions.filter((s) => s.tier === t).length }));
  const criticalAlerts = alerts.filter((a) => a.tier === "critical" || a.tier === "high").length;

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <Panel className="flex flex-col items-center justify-center p-5" glow>
        <div className="mb-1 mono text-[10px] uppercase tracking-[0.22em] text-faint">Fleet Trust Index</div>
        <TrustGauge value={avgTrust} tier={fleetTier} size={168} label={TIER_META[fleetTier].label} />
        <div className="mt-2 text-center text-[11px] text-muted">
          Worst active posture:{" "}
          <span className={cn("font-semibold", TIER_CLASSES[worst].text)}>{TIER_META[worst].label}</span>
        </div>
      </Panel>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatTile icon={Users} label="Privileged sessions" value={sessions.length} tone="brand" />
          <StatTile icon={Activity} label="Active now" value={active.length} tone="trusted" />
          <StatTile icon={ShieldAlert} label="Priority alerts" value={criticalAlerts} tone="high" />
          <StatTile icon={Zap} label="Auto-responses" value={sessions.filter((s) => s.decision !== "allow" && s.decision !== "monitor").length} tone="quantum" />
        </div>

        <Panel className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-fg">Risk distribution</span>
            <span className="mono text-[10px] uppercase tracking-widest text-faint">by trust tier</span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-panel-2">
            {counts.map(
              ({ tier, n }) =>
                n > 0 && (
                  <motion.div
                    key={tier}
                    className={cn("h-full", TIER_CLASSES[tier].dot)}
                    initial={{ width: 0 }}
                    animate={{ width: `${(n / sessions.length) * 100}%` }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  />
                ),
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {counts.map(({ tier, n }) => (
              <div key={tier} className="flex items-center gap-1.5 text-[11px]">
                <span className={cn("h-2 w-2 rounded-full", TIER_CLASSES[tier].dot)} />
                <span className="text-muted">{TIER_META[tier].label}</span>
                <span className="font-semibold text-fg">{n}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone: "brand" | "trusted" | "high" | "quantum";
}) {
  const toneMap = {
    brand: "text-brand bg-brand/10",
    trusted: "text-trusted bg-trusted/10",
    high: "text-high bg-high/10",
    quantum: "text-quantum bg-quantum/10",
  } as const;
  return (
    <Panel className="p-3.5">
      <div className={cn("mb-2 grid h-8 w-8 place-items-center rounded-lg", toneMap[tone])}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-2xl font-bold tabular text-fg">
        <AnimatedNumber value={value} />
      </div>
      <div className="text-[11px] text-muted">{label}</div>
    </Panel>
  );
}

function rank(t: RiskTier): number {
  return TIER_ORDER.indexOf(t);
}
