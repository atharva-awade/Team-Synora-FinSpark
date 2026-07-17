"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Fingerprint, Check, RefreshCw, UserX, ShieldCheck, ShieldAlert } from "lucide-react";
import {
  ENROLL_PHRASE,
  buildProfile,
  extractFeatures,
  featureVector,
  scoreAgainst,
  type BioProfile,
  type KeyFeatures,
  type MatchResult,
} from "@/lib/biometrics";
import { useKeystrokes } from "./use-keystrokes";
import { KeystrokeRhythm } from "./keystroke-rhythm";
import { TrustGauge } from "@/components/ui/gauge";
import { Panel, SectionHeading } from "@/components/ui/primitives";
import { tierFor } from "@/lib/trust-engine";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/cn";

const RECOMMENDED = 3;

export function BiometricLab() {
  const setBioProfile = useAppStore((s) => s.setBioProfile);
  const setLiveMatch = useAppStore((s) => s.setLiveMatch);

  const [phase, setPhase] = useState<"enroll" | "verify">("enroll");
  const [samples, setSamples] = useState<number[][]>([]);
  const [profile, setProfile] = useState<BioProfile | null>(null);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [impostor, setImpostor] = useState(false);

  const { strokes, onKeyDown, onKeyUp, reset } = useKeystrokes();
  const liveFeatures = useMemo(() => extractFeatures(strokes), [strokes]);

  function captureSample() {
    const f = extractFeatures(strokes);
    if (!f) return;
    const next = [...samples, featureVector(f)];
    setSamples(next);
    setValue("");
    reset();
    if (next.length >= RECOMMENDED) finishEnroll(next);
  }

  function finishEnroll(vectors: number[][]) {
    const p = buildProfile(vectors);
    setProfile(p);
    setBioProfile(p);
    setPhase("verify");
    setValue("");
    reset();
    setResult(null);
    setImpostor(false);
  }

  function handleEnrollKey(e: KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      captureSample();
      return;
    }
    onKeyDown(e);
  }

  function handleVerifyKeyUp(e: KeyboardEvent) {
    onKeyUp(e);
    if (!profile) return;
    const f = extractFeatures([...strokes]);
    if (f) {
      const r = scoreAgainst(profile, f);
      setResult(r);
      setLiveMatch(r.confidence);
      setImpostor(false);
    }
  }

  function simulateImpostor() {
    if (!profile) return;
    const m = profile.mean;
    const fake: KeyFeatures = {
      meanDwell: m[0] * 2.15 + 45,
      stdDwell: m[1] * 0.4 + 4,
      meanFlight: m[2] * 2.4 + 70,
      stdFlight: m[3] * 1.6 + 10,
      cps: Math.max(1, m[4] * 0.42),
      n: 32,
    };
    const r = scoreAgainst(profile, fake);
    setResult(r);
    setLiveMatch(r.confidence);
    setImpostor(true);
  }

  function reEnroll() {
    setPhase("enroll");
    setSamples([]);
    setProfile(null);
    setResult(null);
    setValue("");
    setImpostor(false);
    reset();
    setBioProfile(null);
    setLiveMatch(null);
  }

  const confidence = result?.confidence ?? 0;
  const matchPct = Math.round(confidence * 100);
  const tier = tierFor(matchPct);
  const verdict =
    confidence >= 0.7
      ? { label: "Identity confirmed", sub: "Keystroke rhythm matches the enrolled profile.", Icon: ShieldCheck }
      : confidence >= 0.4
        ? { label: "Uncertain — challenge", sub: "Partial match. PRAHARI would demand step-up MFA.", Icon: ShieldAlert }
        : { label: "Stranger detected", sub: "Rhythm does not match. Session would be frozen.", Icon: UserX };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      {/* interaction */}
      <Panel className="p-5">
        <SectionHeading
          eyebrow={phase === "enroll" ? "Step 1 · Enrolment" : "Step 2 · Verification"}
          title={
            <span className="inline-flex items-center gap-2">
              <Fingerprint className="h-4 w-4 text-brand" />
              {phase === "enroll" ? "Teach PRAHARI your typing rhythm" : "Prove it's still you"}
            </span>
          }
        />

        <AnimatePresence mode="wait">
          {phase === "enroll" ? (
            <motion.div key="enroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4">
              <p className="text-[13px] text-muted">
                Type this phrase and press <span className="mono rounded bg-panel-2 px-1.5 py-0.5 text-[11px]">Enter</span>. Repeat{" "}
                {RECOMMENDED}× so we can model the natural variance in your dwell &amp; flight times.
              </p>
              <div className="mono mt-3 rounded-lg border border-border bg-panel-2 px-3 py-2 text-[13px] text-fg select-none">
                {ENROLL_PHRASE}
              </div>
              <input
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleEnrollKey}
                onKeyUp={onKeyUp}
                placeholder="Type here…"
                className="mono mt-3 w-full rounded-lg border border-border bg-panel px-3 py-2.5 text-sm text-fg outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              <div className="mt-3">
                <KeystrokeRhythm strokes={strokes} />
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: RECOMMENDED }).map((_, i) => (
                    <span
                      key={i}
                      className={cn("h-2 w-8 rounded-full transition-colors", i < samples.length ? "bg-brand" : "bg-border")}
                    />
                  ))}
                  <span className="ml-2 text-[11px] text-muted">
                    {samples.length}/{RECOMMENDED} samples
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={captureSample}
                    className="rounded-lg border border-border bg-panel-2 px-3 py-1.5 text-xs font-medium text-muted hover:text-fg"
                  >
                    Capture
                  </button>
                  <button
                    onClick={() => finishEnroll(samples)}
                    disabled={samples.length < 2}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold text-white",
                      samples.length < 2 ? "cursor-not-allowed bg-border" : "bg-brand",
                    )}
                  >
                    Build profile
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="verify" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4">
              <p className="text-[13px] text-muted">
                Type anything below — we score your live rhythm against the enrolled profile on every keystroke. Then try the{" "}
                <span className="font-medium text-fg">impostor</span> button to see a different typist rejected.
              </p>
              <input
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={onKeyDown}
                onKeyUp={handleVerifyKeyUp}
                placeholder="Type freely to verify…"
                className="mono mt-3 w-full rounded-lg border border-border bg-panel px-3 py-2.5 text-sm text-fg outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              <div className="mt-3">
                <KeystrokeRhythm strokes={strokes} color={impostor ? "var(--critical)" : "var(--brand)"} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={simulateImpostor}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-critical/30 bg-critical/10 px-3 py-1.5 text-xs font-semibold text-critical"
                >
                  <UserX className="h-3.5 w-3.5" /> Simulate impostor
                </button>
                <button
                  onClick={() => {
                    setValue("");
                    reset();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-3 py-1.5 text-xs font-medium text-muted hover:text-fg"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Clear
                </button>
                <button
                  onClick={reEnroll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-3 py-1.5 text-xs font-medium text-muted hover:text-fg"
                >
                  Re-enroll
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Panel>

      {/* live result */}
      <Panel className="flex flex-col items-center p-5">
        <SectionHeading eyebrow="Continuous auth" title="Identity assurance" className="w-full" />
        {phase === "verify" && result ? (
          <>
            <div className="mt-4">
              <TrustGauge value={matchPct} tier={tier} size={172} label="MATCH" />
            </div>
            <div
              className={cn(
                "mt-3 flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5",
                tier === "trusted" && "border-trusted/30 bg-trusted/10",
                tier !== "trusted" && confidence >= 0.4 && "border-elevated/30 bg-elevated/10",
                confidence < 0.4 && "border-critical/30 bg-critical/10",
              )}
            >
              <verdict.Icon
                className={cn(
                  "h-5 w-5 shrink-0",
                  tier === "trusted" ? "text-trusted" : confidence >= 0.4 ? "text-elevated" : "text-critical",
                )}
              />
              <div>
                <div className="text-sm font-semibold text-fg">{verdict.label}</div>
                <div className="text-[11px] text-muted">{verdict.sub}</div>
              </div>
            </div>

            <div className="mt-4 w-full space-y-2">
              <div className="mono text-[10px] uppercase tracking-widest text-faint">Feature deviation (σ)</div>
              {result.perFeature.map((p) => (
                <div key={p.label} className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-[11px] text-muted">{p.label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                    <motion.div
                      className={cn("h-full rounded-full", p.z > 2 ? "bg-critical" : p.z > 1 ? "bg-elevated" : "bg-trusted")}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (p.z / 3) * 100)}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="mono w-10 shrink-0 text-right text-[10px] text-faint">{p.z.toFixed(2)}σ</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full border border-dashed border-border">
              <Fingerprint className="h-8 w-8 text-faint" />
            </div>
            <p className="max-w-[220px] text-[13px] text-muted">
              {profile ? "Start typing to verify." : "Enroll your rhythm to activate continuous authentication."}
            </p>
            {liveFeatures && phase === "enroll" && (
              <div className="mono text-[11px] text-faint">
                dwell µ {liveFeatures.meanDwell.toFixed(0)}ms · flight µ {liveFeatures.meanFlight.toFixed(0)}ms
              </div>
            )}
          </div>
        )}

        <div className="mt-auto w-full pt-4">
          <div className="flex items-start gap-2 rounded-lg bg-panel-2 p-2.5 text-[11px] leading-relaxed text-muted">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            In production this scores <span className="font-medium text-fg">every keystroke</span> of a privileged session —
            a sustained drop instantly lowers the session&apos;s trust score and triggers step-up or freeze.
          </div>
        </div>
      </Panel>
    </div>
  );
}
