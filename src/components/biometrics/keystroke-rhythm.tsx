"use client";

import { motion } from "framer-motion";
import type { RawKeystroke } from "@/lib/biometrics";

/** Timeline of keystrokes: bar length = dwell, gap = flight time. */
export function KeystrokeRhythm({
  strokes,
  color = "var(--brand)",
  height = 56,
}: {
  strokes: RawKeystroke[];
  color?: string;
  height?: number;
}) {
  if (strokes.length < 2) {
    return (
      <div className="grid h-14 place-items-center rounded-lg border border-dashed border-border text-[11px] text-faint">
        Start typing to capture your rhythm…
      </div>
    );
  }
  const t0 = strokes[0].down;
  const tEnd = strokes[strokes.length - 1].up;
  const span = Math.max(1, tEnd - t0);
  const W = 1000;
  const H = height;
  const maxDwell = Math.max(...strokes.map((s) => s.up - s.down), 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={height} preserveAspectRatio="none" className="overflow-visible">
      <line x1="0" y1={H - 8} x2={W} y2={H - 8} stroke="var(--border)" strokeWidth="1" />
      {strokes.map((s, i) => {
        const x = ((s.down - t0) / span) * (W - 14);
        const w = Math.max(4, ((s.up - s.down) / span) * (W - 14));
        const dwell = s.up - s.down;
        const barH = 8 + (dwell / maxDwell) * (H - 22);
        return (
          <motion.rect
            key={i}
            x={x}
            width={w}
            initial={{ opacity: 0, height: 0, y: H - 8 }}
            animate={{ opacity: 1, height: barH, y: H - 8 - barH }}
            transition={{ duration: 0.25, delay: Math.min(i * 0.012, 0.4) }}
            rx={2}
            fill={color}
            fillOpacity={0.8}
          />
        );
      })}
    </svg>
  );
}
