"use client";

import { motion } from "framer-motion";
import { Fingerprint } from "lucide-react";
import { BiometricLab } from "@/components/biometrics/biometric-lab";
import { Badge } from "@/components/ui/primitives";

export default function BiometricsPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-fg">Behavioural Biometrics</h1>
          <Badge tone="brand">
            <Fingerprint className="h-3 w-3" /> Continuous authentication
          </Badge>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Credentials prove who logged in — biometrics prove who is <em>still</em> at the keyboard. PRAHARI models the
          micro-timing of how you type (dwell &amp; flight) and re-checks it continuously. This is the signal legacy PAM
          cannot see, and it&apos;s what catches a compromised or handed-off privileged session.
        </p>
      </motion.div>

      <BiometricLab />
    </div>
  );
}
