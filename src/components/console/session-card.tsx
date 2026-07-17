"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Laptop, MapPin, Clock, ChevronRight, Fingerprint } from "lucide-react";
import type { Session } from "@/lib/types";
import { useAppStore } from "@/store/useAppStore";
import { userById, resourceById } from "@/lib/seed";
import { TIER_CLASSES } from "@/lib/ui";
import { TIER_META, DECISION_META } from "@/lib/trust-engine";
import { MiniMeter } from "@/components/ui/gauge";
import { AnimatedNumber } from "@/components/ui/ticker";
import { TierBadge } from "@/components/ui/primitives";
import { fmtClock } from "@/lib/format";
import { cn } from "@/lib/cn";

const EMPLOYMENT_LABEL: Record<string, { label: string; tone: string }> = {
  employee: { label: "Employee", tone: "text-muted bg-panel-3 border-border" },
  contractor: { label: "Contractor", tone: "text-accent bg-accent/10 border-accent/25" },
  vendor: { label: "Vendor", tone: "text-accent bg-accent/10 border-accent/25" },
  admin: { label: "Admin", tone: "text-quantum bg-quantum/10 border-quantum/25" },
};

export function SessionCard({ session, index = 0 }: { session: Session; index?: number }) {
  const events = useAppStore((s) => s.events);
  const user = userById(session.userId);
  if (!user) return null;

  const lastEvent = events.find((e) => e.sessionId === session.id);
  const resource = resourceById(lastEvent?.resourceId);
  const c = TIER_CLASSES[session.tier];
  const emp = EMPLOYMENT_LABEL[user.employment];
  const impersonated = session.scripted;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link href={`/console/session/${session.id}`}>
        <motion.div
          whileHover={{ y: -2 }}
          className={cn(
            "panel group relative cursor-pointer p-4 transition-shadow hover:shadow-md",
            session.tier === "critical" && "ring-1",
            session.tier === "critical" && c.ring,
          )}
        >
          {/* left accent bar */}
          <span className={cn("absolute inset-y-3 left-0 w-1 rounded-full", c.dot)} />

          <div className="flex items-start justify-between gap-3 pl-2">
            <div className="flex items-start gap-3">
              <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-semibold", c.bg, c.text)}>
                {user.initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-fg">{user.name}</span>
                  {impersonated && (
                    <span className="mono rounded bg-critical/15 px-1.5 text-[9px] font-semibold uppercase text-critical">
                      credential reuse
                    </span>
                  )}
                </div>
                <div className="truncate text-[11px] text-muted">{user.role}</div>
              </div>
            </div>
            <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium", emp.tone)}>
              {emp.label}
            </span>
          </div>

          {/* context */}
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-2 text-[11px] text-faint">
            <span className="inline-flex items-center gap-1">
              <Laptop className="h-3 w-3" /> {session.context.device}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {session.context.location}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {fmtClock(session.startedAt)}
            </span>
          </div>

          {/* resource + activity */}
          {resource && (
            <div className="mt-2.5 rounded-lg border border-border bg-panel-2 px-2.5 py-1.5 pl-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-medium text-fg">{resource.name}</span>
                <span className="mono shrink-0 text-[10px] text-faint">S{resource.sensitivity}</span>
              </div>
              {lastEvent?.detail && (
                <div className="mono mt-0.5 truncate text-[10px] text-muted">{lastEvent.detail}</div>
              )}
            </div>
          )}

          {/* trust */}
          <div className="mt-3 pl-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 text-faint">
                <Fingerprint className="h-3 w-3" />
                ID {Math.round(session.biometricMatch * 100)}%
              </span>
              <span className={cn("font-semibold", c.text)}>
                <AnimatedNumber value={session.trust} /> <span className="text-faint font-normal">/100</span>
              </span>
            </div>
            <div className="mt-1.5">
              <MiniMeter value={session.trust} tier={session.tier} />
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <TierBadge tier={session.tier} label={TIER_META[session.tier].label} />
              <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium", TIER_CLASSES[session.tier].text)}>
                {DECISION_META[session.decision].label}
                <ChevronRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
