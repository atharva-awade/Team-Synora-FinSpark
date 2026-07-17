"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { PqcPanel } from "@/components/vault/pqc-panel";
import { VaultSecrets } from "@/components/vault/vault-secrets";
import { LedgerView } from "@/components/vault/ledger-view";
import { Badge } from "@/components/ui/primitives";

export default function VaultPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-fg">Quantum Vault &amp; Audit Ledger</h1>
          <Badge tone="quantum">
            <ShieldCheck className="h-3 w-3" /> Post-quantum
          </Badge>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Credentials are sealed with ML-KEM-768 and every audit entry is signed with ML-DSA-65 and hash-chained.
          Even a domain admin who owns the server cannot rewrite history undetected — and none of it breaks on Q-Day.
        </p>
      </motion.div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <PqcPanel />
          <VaultSecrets />
        </div>
        <LedgerView />
      </div>
    </div>
  );
}
