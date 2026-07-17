"use client";

import { AnimatePresence, motion } from "framer-motion";
import { GitBranch, Users, ArrowUpRight, Crosshair, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Panel, SectionHeading, TierBadge } from "@/components/ui/primitives";
import { TIER_META } from "@/lib/trust-engine";
import { TIER_CLASSES } from "@/lib/ui";
import type { RiskTier } from "@/lib/types";
import { cn } from "@/lib/cn";

interface Finding {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  tier: RiskTier;
  show: boolean;
}

export function FindingsPanel() {
  const attackStep = useAppStore((s) => s.attackStep);

  const findings: Finding[] = [
    {
      id: "sod",
      icon: ShieldAlert,
      title: "Separation-of-duties violation",
      desc: "Vikram Nair holds both Domain Admin and Backup Operators — can mint identities and exfiltrate backups unchecked.",
      tier: "elevated",
      show: true,
    },
    {
      id: "vendor",
      icon: Users,
      title: "Vendor standing access",
      desc: "Deepak Rao (Euronet) retained ATM-switch access beyond the JIT window on 2 prior days.",
      tier: "guarded",
      show: true,
    },
    {
      id: "collusion",
      icon: Users,
      title: "Credential reuse / impossible travel",
      desc: "finacle_dba* authenticated from Rotterdam while Rahul's badge shows on-site at Mumbai HQ.",
      tier: "critical",
      show: attackStep >= 1,
    },
    {
      id: "lateral",
      icon: ArrowUpRight,
      title: "Lateral movement detected",
      desc: "finacle_dba* pivoted Core DB → Domain Controller in under 60s — privilege-escalation pattern.",
      tier: "critical",
      show: attackStep >= 2,
    },
    {
      id: "crown",
      icon: Crosshair,
      title: "Crown-jewel proximity",
      desc: "External node is 2 hops from the VIP canary. Deception tripwire armed.",
      tier: "critical",
      show: attackStep >= 3,
    },
  ];

  const visible = findings.filter((f) => f.show);

  return (
    <Panel className="p-4">
      <SectionHeading
        eyebrow="Graph analytics"
        title={
          <span className="inline-flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-brand" /> Detected patterns
          </span>
        }
        className="mb-3"
      />
      <div className="space-y-2.5">
        <AnimatePresence initial={false}>
          {visible.map((f) => {
            const c = TIER_CLASSES[f.tier];
            return (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn("rounded-xl border p-3", c.bg, c.border)}
              >
                <div className="flex items-start gap-2.5">
                  <f.icon className={cn("mt-0.5 h-4 w-4 shrink-0", c.text)} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-semibold text-fg">{f.title}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{f.desc}</p>
                    <div className="mt-1.5">
                      <TierBadge tier={f.tier} label={TIER_META[f.tier].label} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="mt-3 rounded-lg bg-panel-2 p-2.5 text-[11px] leading-relaxed text-muted">
        The graph correlates identities, entitlements and live sessions to expose toxic
        combinations and attack paths a per-session view would miss.
      </div>
    </Panel>
  );
}
