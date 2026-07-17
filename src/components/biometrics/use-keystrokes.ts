"use client";

import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { RawKeystroke } from "@/lib/biometrics";

/** Captures per-key dwell (hold) and flight (gap) timings from an input. */
export function useKeystrokes() {
  const [strokes, setStrokes] = useState<RawKeystroke[]>([]);
  const downMap = useRef<Map<string, number>>(new Map());

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const k = e.key;
    if (k.length !== 1 && k !== "Backspace") return;
    if (!downMap.current.has(k)) downMap.current.set(k, performance.now());
  }, []);

  const onKeyUp = useCallback((e: KeyboardEvent) => {
    const k = e.key;
    const down = downMap.current.get(k);
    downMap.current.delete(k);
    if (down == null || k.length !== 1) return;
    setStrokes((prev) => [...prev, { key: k, down, up: performance.now() }]);
  }, []);

  const reset = useCallback(() => {
    downMap.current.clear();
    setStrokes([]);
  }, []);

  return { strokes, onKeyDown, onKeyUp, reset };
}
