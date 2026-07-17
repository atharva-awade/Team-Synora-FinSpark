"use client";

import { motion } from "framer-motion";
import { Radar, ListFilter } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { RiskOverview } from "@/components/console/risk-overview";
import { SessionCard } from "@/components/console/session-card";
import { TelemetryFeed } from "@/components/console/telemetry-feed";
import { AlertList } from "@/components/console/alert-list";
import { Panel, SectionHeading, LiveDot } from "@/components/ui/primitives";

export default function CommandCenterPage() {
  const sessions = useAppStore((s) => s.sessions);
  const initialized = useAppStore((s) => s.initialized);
  const ordered = [...sessions].sort((a, b) => a.trust - b.trust);

  if (!initialized) return <BootSkeleton />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-fg">Command Center</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-trusted/30 bg-trusted/10 px-2 py-0.5 text-[11px] font-medium text-trusted">
              <LiveDot tier="trusted" /> Real-time
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Continuous, risk-adaptive oversight of every privileged session across the bank.
          </p>
        </div>
      </motion.div>

      <RiskOverview />

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div>
          <SectionHeading
            eyebrow="Live sessions"
            title={
              <span className="inline-flex items-center gap-2">
                <Radar className="h-4 w-4 text-brand" /> Privileged sessions
              </span>
            }
            right={
              <span className="inline-flex items-center gap-1.5 text-[11px] text-faint">
                <ListFilter className="h-3.5 w-3.5" /> sorted by risk
              </span>
            }
            className="mb-3"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {ordered.map((s, i) => (
              <SessionCard key={s.id} session={s} index={i} />
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <Panel className="flex max-h-[420px] flex-col p-4">
            <SectionHeading
              eyebrow="Telemetry"
              title="Live activity stream"
              right={<LiveDot tier="guarded" />}
              className="mb-3"
            />
            <div className="-mr-2 overflow-y-auto pr-2">
              <TelemetryFeed limit={30} />
            </div>
          </Panel>

          <div>
            <SectionHeading eyebrow="Signals" title="Active alerts" className="mb-3" />
            <AlertList />
          </div>
        </div>
      </div>
    </div>
  );
}

function BootSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-panel-2" />
      <div className="h-44 animate-pulse rounded-2xl bg-panel-2" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-52 animate-pulse rounded-2xl bg-panel-2" />
        ))}
      </div>
    </div>
  );
}
