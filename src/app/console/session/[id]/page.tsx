"use client";

import { use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Laptop, MapPin, Clock, Globe, Fingerprint, ShieldAlert, Snowflake, Ban, KeyRound } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { userById } from "@/lib/seed";
import { TrustGauge } from "@/components/ui/gauge";
import { TrustBreakdown } from "@/components/console/trust-breakdown";
import { TelemetryFeed } from "@/components/console/telemetry-feed";
import { Panel, SectionHeading, TierBadge, Badge } from "@/components/ui/primitives";
import { TIER_META, DECISION_META } from "@/lib/trust-engine";
import { TIER_CLASSES } from "@/lib/ui";
import { fmtClock } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { SessionStatus } from "@/lib/types";

export default function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const session = useAppStore((s) => s.sessions.find((se) => se.id === id));
  const overrideDecision = useAppStore((s) => s.overrideDecision);

  if (!session) {
    return (
      <div className="space-y-4">
        <Link href="/console" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" /> Command Center
        </Link>
        <Panel className="p-10 text-center text-sm text-muted">Session not found.</Panel>
      </div>
    );
  }

  const user = userById(session.userId);
  const c = TIER_CLASSES[session.tier];

  const controls: { label: string; icon: React.ComponentType<{ className?: string }>; status: SessionStatus; tone: string }[] = [
    { label: "Step-up MFA", icon: KeyRound, status: "stepped-up", tone: "text-elevated border-elevated/30 bg-elevated/10" },
    { label: "Freeze", icon: Snowflake, status: "frozen", tone: "text-high border-high/30 bg-high/10" },
    { label: "Revoke", icon: Ban, status: "revoked", tone: "text-critical border-critical/30 bg-critical/10" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link href="/console" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" /> Command Center
        </Link>
        <span className="mono text-[11px] text-faint">session {session.id}</span>
      </div>

      {/* header */}
      <Panel className="p-5" glow={session.tier === "critical"}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={cn("grid h-12 w-12 place-items-center rounded-xl text-base font-semibold", c.bg, c.text)}>
              {user?.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-fg">{user?.name}</h1>
                {session.scripted && (
                  <span className="mono rounded bg-critical/15 px-1.5 text-[9px] font-semibold uppercase text-critical">
                    credential reuse
                  </span>
                )}
              </div>
              <div className="text-sm text-muted">{user?.role} · {user?.department}</div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-faint">
                <span className="inline-flex items-center gap-1"><Laptop className="h-3.5 w-3.5" /> {session.context.device}{!session.context.deviceKnown && " (unmanaged)"}</span>
                <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {session.context.location}</span>
                <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {session.context.ip} · {session.context.network}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> since {fmtClock(session.startedAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <TierBadge tier={session.tier} label={TIER_META[session.tier].label} />
            <span className="mono text-[11px] text-faint capitalize">status: {session.status}</span>
          </div>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        {/* left: trust + controls */}
        <div className="space-y-5">
          <Panel className="flex flex-col items-center p-5">
            <SectionHeading eyebrow="Live trust" title="Session trust score" className="w-full" />
            <div className="my-3">
              <TrustGauge value={session.trust} tier={session.tier} size={172} label={TIER_META[session.tier].label} />
            </div>
            <div className={cn("w-full rounded-xl border px-3 py-2 text-center", c.bg, c.border)}>
              <div className="mono text-[10px] uppercase tracking-widest text-faint">Auto-response</div>
              <div className={cn("text-sm font-semibold", c.text)}>{DECISION_META[session.decision].label}</div>
            </div>
          </Panel>

          <Panel className="p-4">
            <SectionHeading eyebrow="Identity assurance" title="Continuous auth" className="mb-3" />
            <div className="flex items-center justify-between rounded-lg bg-panel-2 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] text-muted"><Fingerprint className="h-4 w-4 text-brand" /> Biometric match</span>
              <span className={cn("mono font-semibold", session.biometricMatch >= 0.7 ? "text-trusted" : "text-critical")}>
                {Math.round(session.biometricMatch * 100)}%
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-lg bg-panel-2 px-3 py-2">
              <span className="text-[12px] text-muted">Behaviour deviation</span>
              <span className="mono font-semibold text-fg">{Math.round(session.behaviourDeviation * 100)}%</span>
            </div>
          </Panel>

          <Panel className="p-4">
            <SectionHeading eyebrow="Analyst controls" title="Override policy" className="mb-3" />
            <div className="grid grid-cols-3 gap-2">
              {controls.map((ctl) => (
                <button
                  key={ctl.label}
                  onClick={() => overrideDecision(session.id, ctl.status)}
                  className={cn("flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-[11px] font-medium transition-transform hover:scale-[1.03]", ctl.tone)}
                >
                  <ctl.icon className="h-4 w-4" />
                  {ctl.label}
                </button>
              ))}
            </div>
          </Panel>
        </div>

        {/* right: breakdown + activity */}
        <div className="space-y-5">
          <Panel className="p-5">
            <SectionHeading
              eyebrow="Explainable risk"
              title={<span className="inline-flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-brand" /> Why this trust score</span>}
              right={<Badge tone="brand">{session.assessment?.factors.length ?? 0} factors</Badge>}
              className="mb-4"
            />
            {session.assessment ? (
              <TrustBreakdown factors={session.assessment.factors} />
            ) : (
              <p className="text-sm text-muted">No assessment available.</p>
            )}
          </Panel>

          <Panel className="flex max-h-[420px] flex-col p-5">
            <SectionHeading eyebrow="Session recording" title="Command & activity log" className="mb-3" />
            <div className="-mr-2 overflow-y-auto pr-2">
              <TelemetryFeed sessionId={session.id} limit={40} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
