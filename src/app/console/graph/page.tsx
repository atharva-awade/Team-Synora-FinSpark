"use client";

import { motion } from "framer-motion";
import { Share2 } from "lucide-react";
import { ThreatGraph } from "@/components/graph/threat-graph";
import { FindingsPanel } from "@/components/graph/findings-panel";
import { Badge } from "@/components/ui/primitives";

export default function GraphPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-fg">Threat Graph</h1>
          <Badge tone="brand">
            <Share2 className="h-3 w-3" /> Identity &amp; access graph
          </Badge>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Identities, entitlements and live sessions as one graph. PRAHARI surfaces separation-of-duties
          violations, collusion signals and lateral-movement paths toward the crown jewels — run the attack
          simulation to watch a path light up in real time.
        </p>
      </motion.div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <ThreatGraph />
        <FindingsPanel />
      </div>
    </div>
  );
}
