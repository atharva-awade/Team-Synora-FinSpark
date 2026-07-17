"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  LogIn,
  KeyRound,
  Terminal,
  Database,
  FileText,
  Settings2,
  Download,
  ArrowUpCircle,
  Crosshair,
  Shield,
  FileWarning,
  type LucideIcon,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { userById, resourceById } from "@/lib/seed";
import type { EventKind, TelemetryEvent } from "@/lib/types";
import { SEVERITY_TIER, TIER_CLASSES } from "@/lib/ui";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/cn";

const KIND_ICON: Record<EventKind, LucideIcon> = {
  login: LogIn,
  mfa: KeyRound,
  command: Terminal,
  query: Database,
  "file-access": FileText,
  "config-change": Settings2,
  export: Download,
  "privilege-escalation": ArrowUpCircle,
  honeytoken: Crosshair,
  policy: Shield,
  tamper: FileWarning,
};

export function TelemetryFeed({ sessionId, limit = 40 }: { sessionId?: string; limit?: number }) {
  const events = useAppStore((s) => s.events);
  const list = [...events]
    .filter((e) => (sessionId ? e.sessionId === sessionId : true))
    .sort((a, b) => b.ts - a.ts)
    .slice(0, limit);

  return (
    <div className="flex flex-col gap-1.5">
      <AnimatePresence initial={false}>
        {list.map((e) => (
          <EventRow key={e.id} event={e} showActor={!sessionId} />
        ))}
      </AnimatePresence>
      {list.length === 0 && (
        <div className="py-8 text-center text-xs text-faint">No telemetry yet.</div>
      )}
    </div>
  );
}

function EventRow({ event, showActor }: { event: TelemetryEvent; showActor: boolean }) {
  const Icon = KIND_ICON[event.kind];
  const tier = SEVERITY_TIER[event.severity];
  const c = TIER_CLASSES[tier];
  const user = userById(useAppStore.getState().sessions.find((s) => s.id === event.sessionId)?.userId ?? "");
  const resource = resourceById(event.resourceId);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -12, height: 0 }}
      animate={{ opacity: 1, x: 0, height: "auto" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-2.5 py-2",
        event.severity === "critical" ? cn(c.bg, c.border) : "border-transparent hover:bg-panel-2",
      )}
    >
      <div className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md", c.bg, c.text)}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {showActor && user && <span className="text-[11px] font-semibold text-fg">{user.name}</span>}
          {resource && <span className="text-[11px] text-muted">{resource.name}</span>}
          <span className="mono ml-auto shrink-0 text-[10px] text-faint">{fmtTime(event.ts)}</span>
        </div>
        <div className="mono mt-0.5 truncate text-[11px] text-muted">{event.detail}</div>
        {event.intent && (
          <div className={cn("mt-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium", c.bg, c.text)}>
            {event.intent}
          </div>
        )}
      </div>
    </motion.div>
  );
}
