"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Fingerprint,
  Share2,
  ShieldCheck,
  Siren,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Wordmark } from "./logo";
import { useAppStore } from "@/store/useAppStore";
import { LiveDot } from "@/components/ui/primitives";

const NAV = [
  { href: "/console", label: "Command Center", icon: LayoutDashboard, desc: "Live sessions & risk" },
  { href: "/console/biometrics", label: "Behavioural Biometrics", icon: Fingerprint, desc: "Continuous auth" },
  { href: "/console/graph", label: "Threat Graph", icon: Share2, desc: "Collusion & lateral" },
  { href: "/console/vault", label: "Quantum Vault", icon: ShieldCheck, desc: "PQC ledger & secrets" },
  { href: "/console/incident", label: "Incident Replay", icon: Siren, desc: "Forensics & reports" },
];

export function Sidebar() {
  const pathname = usePathname();
  const sessions = useAppStore((s) => s.sessions);
  const activeCount = sessions.filter((s) => s.status !== "ended" && s.status !== "revoked").length;

  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-border bg-panel/60 px-3 py-4 backdrop-blur-xl lg:flex">
      <div className="px-2">
        <Link href="/">
          <Wordmark />
        </Link>
      </div>

      <nav className="mt-7 flex flex-col gap-1">
        {NAV.map((item) => {
          const active =
            item.href === "/console"
              ? pathname === "/console"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active ? "text-fg" : "text-muted hover:text-fg",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl border border-brand/30 bg-brand/10"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <Icon className={cn("relative z-10 h-[18px] w-[18px] shrink-0", active && "text-brand")} />
              <span className="relative z-10 flex flex-col leading-tight">
                <span className="font-medium">{item.label}</span>
                <span className="text-[11px] text-faint">{item.desc}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 px-1">
        <div className="rounded-xl border border-border bg-panel-2 p-3">
          <div className="flex items-center justify-between">
            <span className="mono text-[10px] uppercase tracking-widest text-faint">Sessions live</span>
            <LiveDot tier="trusted" />
          </div>
          <div className="mt-1 text-2xl font-semibold tabular text-fg">{activeCount}</div>
          <div className="text-[11px] text-muted">privileged sessions monitored</div>
        </div>
        <div className="flex items-center gap-2 px-1 text-[10px] text-faint">
          <span className="mono uppercase tracking-widest">FinSpark&apos;26</span>
          <span>·</span>
          <span>Bank of Maharashtra</span>
        </div>
      </div>
    </aside>
  );
}
