"use client";

import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function AnimatedNumber({
  value,
  decimals = 0,
  className,
  duration = 0.8,
  suffix = "",
}: {
  value: number;
  decimals?: number;
  className?: string;
  duration?: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, duration]);

  return (
    <span className={cn("tabular", className)}>
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}
