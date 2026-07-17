import { NetworkCanvas } from "./network-canvas";

export function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute inset-0 opacity-70">
        <NetworkCanvas />
      </div>
      <div
        className="animate-float absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--brand) 40%, transparent), transparent 70%)" }}
      />
      <div
        className="animate-float absolute top-[20%] left-[-15%] h-[460px] w-[460px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--brand-3) 40%, transparent), transparent 70%)", animationDelay: "-2s" }}
      />
      <div
        className="animate-float absolute bottom-[-15%] right-[20%] h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--quantum) 40%, transparent), transparent 70%)", animationDelay: "-4s" }}
      />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 80% at 50% 0%, transparent 40%, var(--canvas) 100%)" }}
      />
    </div>
  );
}
