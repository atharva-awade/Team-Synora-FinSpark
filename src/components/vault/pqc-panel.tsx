"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, ShieldOff, KeyRound, PenTool, Cpu } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Panel, SectionHeading } from "@/components/ui/primitives";
import { fmtBytes } from "@/lib/format";
import { cn } from "@/lib/cn";

export function PqcPanel() {
  const pqc = useAppStore((s) => s.pqc);
  const [mode, setMode] = useState<"classical" | "pqc">("pqc");

  return (
    <Panel className="p-5">
      <SectionHeading
        eyebrow="Quantum-safe security"
        title={
          <span className="inline-flex items-center gap-2">
            <Cpu className="h-4 w-4 text-quantum" /> Post-Quantum Cryptography
          </span>
        }
      />

      {/* Q-Day toggle */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] text-muted">“Harvest-now, decrypt-later” resilience</span>
          <div className="flex rounded-lg border border-border bg-panel-2 p-0.5">
            {(["classical", "pqc"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "relative rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                  mode === m ? "text-white" : "text-muted hover:text-fg",
                )}
              >
                {mode === m && (
                  <motion.span
                    layoutId="qday-pill"
                    className="absolute inset-0 rounded-md"
                    style={{ background: m === "pqc" ? "var(--quantum)" : "var(--critical)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{m === "pqc" ? "PRAHARI (PQC)" : "Classical RSA/ECC"}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-3.5",
              mode === "pqc" ? "border-quantum/30 bg-quantum/10" : "border-critical/30 bg-critical/10",
            )}
          >
            {mode === "pqc" ? (
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-quantum" />
            ) : (
              <ShieldOff className="mt-0.5 h-6 w-6 shrink-0 text-critical" />
            )}
            <div>
              <div className={cn("text-sm font-semibold", mode === "pqc" ? "text-quantum" : "text-critical")}>
                {mode === "pqc" ? "Quantum-resistant" : "Vulnerable to Shor's algorithm"}
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
                {mode === "pqc"
                  ? "Lattice-based ML-KEM & ML-DSA have no known quantum attack. Credentials and audit signatures captured today stay secure beyond Q-Day."
                  : "RSA-2048 / ECDSA can be broken by a cryptographically-relevant quantum computer. Ciphertext an adversary harvests today would be decrypted retroactively."}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* algorithm specs */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <AlgoCard
          icon={PenTool}
          name={pqc?.sigAlgo ?? "ML-DSA-65"}
          use="Audit-ledger signatures"
          rows={[
            ["Public key", pqc ? fmtBytes(pqc.dsaPublicKeyBytes) : "—"],
            ["Signature", pqc ? fmtBytes(pqc.dsaSignatureBytes) : "—"],
            ["Security", pqc?.securityCategory ?? "—"],
          ]}
        />
        <AlgoCard
          icon={KeyRound}
          name={pqc?.kemAlgo ?? "ML-KEM-768"}
          use="Credential encapsulation"
          rows={[
            ["Public key", pqc ? fmtBytes(pqc.kemPublicKeyBytes) : "—"],
            ["Ciphertext", pqc ? fmtBytes(pqc.kemCiphertextBytes) : "—"],
            ["Security", pqc?.securityCategory ?? "—"],
          ]}
        />
      </div>
      <p className="mt-3 text-[11px] text-faint">
        Executed live in-browser via <span className="mono">@noble/post-quantum</span> — NIST FIPS 203 / 204.
      </p>
    </Panel>
  );
}

function AlgoCard({
  icon: Icon,
  name,
  use,
  rows,
}: {
  icon: React.ComponentType<{ className?: string }>;
  name: string;
  use: string;
  rows: [string, string][];
}) {
  return (
    <div className="rounded-xl border border-border bg-panel-2 p-3.5">
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-quantum/10 text-quantum">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="mono text-[12px] font-semibold text-fg">{name}</div>
          <div className="text-[10px] text-faint">{use}</div>
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between text-[11px]">
            <span className="text-muted">{k}</span>
            <span className="mono text-fg">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
