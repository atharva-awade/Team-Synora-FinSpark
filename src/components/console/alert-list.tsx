"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { userById } from "@/lib/seed";
import { TIER_CLASSES } from "@/lib/ui";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/cn";

export function AlertList({ limit = 8 }: { limit?: number }) {
  const alerts = useAppStore((s) => s.alerts);
  const list = [...alerts].sort((a, b) => b.ts - a.ts).slice(0, limit);

  return (
    <div className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {list.map((a) => {
          const c = TIER_CLASSES[a.tier];
          const user = userById(a.userId);
          return (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <Link
                href={`/console/session/${a.sessionId}`}
                className={cn("block rounded-xl border p-3 transition-shadow hover:shadow-sm", c.bg, c.border)}
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className={cn("mt-0.5 h-4 w-4 shrink-0", c.text)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("text-[12px] font-semibold", c.text)}>{a.title}</span>
                      <span className="mono shrink-0 text-[10px] text-faint">{fmtTime(a.ts)}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{a.reason}</p>
                    {user && <span className="mt-1 inline-block text-[10px] text-faint">{user.name}</span>}
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </AnimatePresence>
      {list.length === 0 && <div className="py-6 text-center text-xs text-faint">No active alerts.</div>}
    </div>
  );
}
