import Link from "next/link";
import { ArrowRight, Fingerprint, ShieldCheck, Crosshair, Brain, GitBranch } from "lucide-react";
import { Wordmark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HeroBackground } from "@/components/hero/hero-background";

const PILLARS = [
  { icon: Fingerprint, title: "Behavioural biometrics", desc: "Continuous “is it still you?” keystroke & mouse auth." },
  { icon: Brain, title: "AI intent analysis", desc: "Explains what a privileged user is really doing." },
  { icon: Crosshair, title: "Deception honeytokens", desc: "Zero-false-positive insider tripwires." },
  { icon: ShieldCheck, title: "Post-quantum ledger", desc: "Tamper-evident, ML-DSA-signed audit trail." },
  { icon: GitBranch, title: "Collusion graph", desc: "Lateral movement & separation-of-duties." },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <HeroBackground />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Wordmark />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/console"
            className="hidden items-center gap-1.5 rounded-lg border border-border bg-panel px-3.5 py-2 text-sm font-medium text-fg shadow-sm transition-colors hover:border-border-strong sm:inline-flex"
          >
            Launch console <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6">
        <section className="pt-16 pb-20 text-center md:pt-24">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-panel/70 px-3 py-1 text-[12px] text-muted backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-trusted" />
            FinSpark&apos;26 · Bank of Maharashtra · Problem Statement 1
          </div>
          <h1 className="mx-auto max-w-4xl text-balance text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-6xl">
            The insider is already <span className="text-gradient">inside.</span>
            <br /> PRAHARI watches the trust, not just the login.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted md:text-lg">
            A zero-trust guardian for privileged access &amp; insider-threat detection — AI behavioural
            analytics, continuous biometrics, deception, and a quantum-safe immutable audit ledger.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/console"
              className="group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-md"
              style={{ background: "linear-gradient(100deg, var(--brand-2), var(--brand-3))" }}
            >
              Enter the Command Center
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <span className="text-[13px] text-faint">Then hit “Simulate Insider Attack”.</span>
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-5">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-2xl border border-border bg-panel/70 p-4 text-left backdrop-blur">
                <p.icon className="h-5 w-5 text-brand" />
                <div className="mt-3 text-sm font-semibold text-fg">{p.title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-muted">{p.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
