"use client";

import { motion } from "framer-motion";
import { Lock, RotateCw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { userById, resourceById } from "@/lib/seed";
import { truncateHex } from "@/lib/pqc";
import { Panel, SectionHeading, Badge } from "@/components/ui/primitives";
import { fmtRelative } from "@/lib/format";

export function VaultSecrets() {
  const vault = useAppStore((s) => s.vault);
  const now = useAppStore((s) => s.now);

  return (
    <Panel className="p-5">
      <SectionHeading
        eyebrow="Encapsulated credentials"
        title={
          <span className="inline-flex items-center gap-2">
            <Lock className="h-4 w-4 text-quantum" /> Privileged Credential Vault
          </span>
        }
        right={<Badge tone="quantum">ML-KEM-768 sealed</Badge>}
      />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {vault.map((v, i) => {
          const owner = userById(v.owner);
          const res = resourceById(v.resourceId);
          return (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-border bg-panel-2 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="mono text-[12px] font-semibold text-fg">{v.name}</span>
                <Lock className="h-3.5 w-3.5 text-quantum" />
              </div>
              <div className="mt-0.5 text-[11px] text-muted">
                {res?.name} · owner {owner?.name.split(" ")[0]}
              </div>
              <div className="mono mt-2 truncate rounded-md bg-quantum/5 px-2 py-1 text-[10px] text-quantum">
                {truncateHex(v.ciphertext, 26, 10)}
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-faint">
                <span className="inline-flex items-center gap-1">
                  <RotateCw className="h-3 w-3" /> rotates every {v.rotationDays}d
                </span>
                <span>rotated {fmtRelative(v.lastRotated, now)}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </Panel>
  );
}
