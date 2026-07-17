"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, SkipForward, RotateCcw, X, Radio } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { ATTACK_SCENES, type AttackScene } from "@/lib/attack-script";
import { cn } from "@/lib/cn";

function focusRoute(focus: AttackScene["focus"]): string {
  switch (focus) {
    case "session":
      return "/console/session/s-omega";
    case "vault":
      return "/console/vault";
    case "graph":
      return "/console/graph";
    case "incident":
      return "/console/incident";
    default:
      return "/console";
  }
}

export function DemoDirector() {
  const router = useRouter();
  const attackRunning = useAppStore((s) => s.attackRunning);
  const attackStep = useAppStore((s) => s.attackStep);
  const advanceAttack = useAppStore((s) => s.advanceAttack);
  const setAttackRunning = useAppStore((s) => s.setAttackRunning);
  const resetWorld = useAppStore((s) => s.resetWorld);

  const total = ATTACK_SCENES.length;
  const scene = attackStep > 0 ? ATTACK_SCENES[attackStep - 1] : null;
  const visible = attackRunning || attackStep > 0;

  // auto-advance engine
  useEffect(() => {
    if (!attackRunning) return;
    if (attackStep === 0) {
      const sc = advanceAttack();
      if (sc) router.push(focusRoute(sc.focus));
      return;
    }
    const cur = ATTACK_SCENES[attackStep - 1];
    if (!cur) return;
    if (attackStep >= total) {
      const t = setTimeout(() => setAttackRunning(false), cur.durationMs);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      const sc = advanceAttack();
      if (sc) router.push(focusRoute(sc.focus));
    }, cur.durationMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attackRunning, attackStep]);

  const handleNext = () => {
    const sc = advanceAttack();
    if (sc) router.push(focusRoute(sc.focus));
  };
  const handleRestart = () => {
    resetWorld();
    setAttackRunning(true);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="fixed bottom-4 left-1/2 z-50 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2"
        >
          <div className="glass overflow-hidden rounded-2xl shadow-lg" style={{ boxShadow: "var(--shadow-lg)" }}>
            {/* progress rail */}
            <div className="flex gap-1 px-4 pt-3">
              {ATTACK_SCENES.map((s) => (
                <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: "linear-gradient(90deg, var(--brand-2), var(--brand-3))" }}
                    initial={false}
                    animate={{ width: attackStep >= s.step ? "100%" : "0%" }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 p-4">
              <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand">
                <Radio className="h-4 w-4 animate-pulse-dot" />
              </div>

              <div className="min-w-0 flex-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={attackStep}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="mono text-[10px] uppercase tracking-widest text-faint">
                        Demo Director · Step {Math.max(1, attackStep)}/{total}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-fg">
                      {scene?.title ?? "Ready"}
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">
                      {scene?.narratorLine ??
                        "Press play to run the scripted insider-threat scenario."}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <DirectorBtn onClick={() => setAttackRunning(!attackRunning)} title={attackRunning ? "Pause" : "Play"}>
                  {attackRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </DirectorBtn>
                <DirectorBtn onClick={handleNext} disabled={attackStep >= total} title="Next scene">
                  <SkipForward className="h-4 w-4" />
                </DirectorBtn>
                <DirectorBtn onClick={handleRestart} title="Restart">
                  <RotateCcw className="h-4 w-4" />
                </DirectorBtn>
                <DirectorBtn onClick={resetWorld} title="Close">
                  <X className="h-4 w-4" />
                </DirectorBtn>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DirectorBtn({
  children,
  onClick,
  disabled,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-lg border border-border bg-panel-2 text-muted transition-colors hover:text-fg hover:border-border-strong",
        disabled && "cursor-not-allowed opacity-40 hover:text-muted",
      )}
    >
      {children}
    </button>
  );
}
