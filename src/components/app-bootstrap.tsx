"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

/** Initialises the seeded world client-side and drives the live clock. */
export function AppBootstrap() {
  const init = useAppStore((s) => s.init);
  const tick = useAppStore((s) => s.tick);
  const ambientTick = useAppStore((s) => s.ambientTick);

  useEffect(() => {
    init();
    const clock = setInterval(tick, 1000);
    const ambient = setInterval(ambientTick, 5200);
    return () => {
      clearInterval(clock);
      clearInterval(ambient);
    };
  }, [init, tick, ambientTick]);

  return null;
}
