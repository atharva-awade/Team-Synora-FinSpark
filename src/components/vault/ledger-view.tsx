"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ShieldX,
  Link2,
  Link2Off,
  FileWarning,
  RotateCcw,
  BadgeCheck,
  Fingerprint,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { truncateHex } from "@/lib/pqc";
import type { EntryVerdict } from "@/lib/ledger";
import { Panel, SectionHeading } from "@/components/ui/primitives";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/cn";

export function LedgerView() {
  const ledger = useAppStore((s) => s.ledger);
  const verdict = useAppStore((s) => s.chainVerdict);
  const verifyLedger = useAppStore((s) => s.verifyLedger);
  const tamperLedger = useAppStore((s) => s.tamperLedger);
  const restoreLedger = useAppStore((s) => s.restoreLedger);
  const [verifying, setVerifying] = useState(false);

  const tampered = ledger.some((e) => e.tampered) || (verdict && !verdict.valid);

  const view = [...ledger].reverse();

  const handleVerify = () => {
    setVerifying(true);
    verifyLedger();
    setTimeout(() => setVerifying(false), 1100);
  };

  return (
    <Panel className="p-5">
      <SectionHeading
        eyebrow="Tamper-evident forensic record"
        title={
          <span className="inline-flex items-center gap-2">
            <BadgeCheck className="h-4 w-4 text-brand" /> Immutable Audit Ledger
          </span>
        }
        right={
          <div className="flex items-center gap-2">
            {tampered && (
              <button
                onClick={restoreLedger}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-2.5 py-1.5 text-[11px] font-medium text-muted hover:text-fg"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restore
              </button>
            )}
            <button
              onClick={handleVerify}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white"
              style={{ background: "linear-gradient(100deg, var(--brand-2), var(--brand-3))" }}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Verify chain
            </button>
          </div>
        }
      />

      {/* status banner */}
      <div
        className={cn(
          "mt-4 flex items-center gap-3 rounded-xl border p-3",
          tampered ? "border-critical/40 bg-critical/10" : "border-trusted/30 bg-trusted/10",
        )}
      >
        {tampered ? <ShieldX className="h-5 w-5 text-critical" /> : <ShieldCheck className="h-5 w-5 text-trusted" />}
        <div className="flex-1">
          <div className={cn("text-sm font-semibold", tampered ? "text-critical" : "text-trusted")}>
            {tampered
              ? `Integrity violation at block #${verdict?.firstBrokenIndex ?? "?"}`
              : "Chain intact — all entries verified"}
          </div>
          <div className="text-[11px] text-muted">
            {tampered
              ? "A signed entry was altered. The hash chain broke and the ML-DSA signature failed — the forgery is rejected."
              : `${ledger.length} entries · SHA3-256 hash chain · ML-DSA-65 signatures`}
          </div>
        </div>
        {verifying && <span className="mono text-[10px] text-muted">verifying…</span>}
      </div>

      {/* chain */}
      <div className="mt-4 max-h-[460px] space-y-0 overflow-y-auto pr-1">
        {view.map((e, i) => {
          const v: EntryVerdict | undefined = verdict?.entries[e.index];
          const broken = v ? !v.ok : false;
          const isLast = i === view.length - 1;
          return (
            <div key={e.index} className="flex gap-3">
              {/* rail */}
              <div className="flex flex-col items-center">
                <motion.div
                  initial={false}
                  animate={{ scale: verifying ? [1, 1.15, 1] : 1 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-[11px] font-semibold",
                    broken ? "border-critical/50 bg-critical/15 text-critical" : "border-brand/30 bg-brand/10 text-brand",
                  )}
                >
                  {e.index}
                </motion.div>
                {!isLast && (
                  <div className="flex flex-1 items-center py-1">
                    {broken ? (
                      <Link2Off className="h-3.5 w-3.5 text-critical" />
                    ) : (
                      <div className="h-full w-px bg-border" style={{ minHeight: 22 }} />
                    )}
                  </div>
                )}
              </div>

              {/* block */}
              <motion.div
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "mb-2 flex-1 rounded-xl border p-3",
                  broken ? "border-critical/40 bg-critical/5" : "border-border bg-panel-2",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="mono text-[11px] font-semibold text-fg">{e.actor}</span>
                      <span className="mono text-[10px] text-faint">{fmtTime(e.ts)}</span>
                      {e.tampered && (
                        <span className="inline-flex items-center gap-1 rounded bg-critical/15 px-1.5 text-[9px] font-semibold uppercase text-critical">
                          <FileWarning className="h-2.5 w-2.5" /> edited
                        </span>
                      )}
                    </div>
                    <div className={cn("mt-0.5 text-[12px]", broken ? "text-critical" : "text-muted")}>{e.action}</div>
                  </div>
                  <VerdictPill v={v} verifying={verifying} />
                </div>

                <div className="mono mt-2 space-y-0.5 border-t border-border pt-2 text-[10px] text-faint">
                  <HashRow icon={Link2} label="prev" value={e.prevHash} ok={v?.linkOk} />
                  <HashRow icon={BadgeCheck} label="hash" value={e.hash} ok={v?.hashOk} />
                  <HashRow icon={Fingerprint} label="ML-DSA" value={e.signature} ok={v?.signatureOk} />
                </div>

                {e.index !== 0 && (
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() => tamperLedger(e.index)}
                      className="text-[10px] font-medium text-faint underline-offset-2 hover:text-critical hover:underline"
                    >
                      simulate tamper
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function VerdictPill({ v, verifying }: { v?: EntryVerdict; verifying: boolean }) {
  if (!v) return null;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        v.ok ? "border-trusted/30 bg-trusted/10 text-trusted" : "border-critical/40 bg-critical/10 text-critical",
      )}
    >
      {v.ok ? <ShieldCheck className="h-3 w-3" /> : <ShieldX className="h-3 w-3" />}
      {verifying ? "…" : v.ok ? "verified" : "tampered"}
    </span>
  );
}

function HashRow({
  icon: Icon,
  label,
  value,
  ok,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  ok?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className={cn("h-3 w-3 shrink-0", ok === false ? "text-critical" : "text-faint")} />
      <span className="w-12 shrink-0 text-faint">{label}</span>
      <span className={cn("truncate", ok === false ? "text-critical" : "text-muted")}>{truncateHex(value, 20, 10)}</span>
    </div>
  );
}
