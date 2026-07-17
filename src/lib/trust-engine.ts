import type {
  PolicyDecision,
  RiskFactor,
  RiskTier,
  TrustAssessment,
} from "./types";

/* ============================================================
   PRAHARI Trust Engine
   A transparent, additive risk model. Trust starts at 100 and
   each factor subtracts an explainable number of points. Every
   decision is fully attributable — no black box. This drives
   risk-based, continuous, adaptive access control.
   ============================================================ */

export interface TrustInput {
  /** continuous-auth confidence the right human is present, 0..1 */
  biometricMatch: number;
  /** local hour of activity, 0..23 */
  hourLocal: number;
  baselineHours: [number, number];
  deviceKnown: boolean;
  network: "corp" | "vpn" | "unmanaged";
  geoAnomaly: boolean;
  impossibleTravel: boolean;
  /** deviation from 90-day behavioural baseline, 0..1 */
  behaviourDeviation: number;
  /** aggregate risk of recent privileged actions, 0..1 */
  actionRisk: number;
  /** highest resource sensitivity touched, 1..5 */
  sensitivityTouched: number;
  /** a decoy credential / canary record was accessed — definitive signal */
  honeytokenHit: boolean;
}

const WEIGHTS = {
  identity: 30,
  temporal: 10,
  device: 12,
  network: 15,
  behaviour: 15,
  action: 18,
  honeytoken: 65,
} as const;

function offHoursSeverity(hour: number, [start, end]: [number, number]): number {
  if (start <= end) {
    if (hour >= start && hour < end) return 0;
    const dist = Math.min(
      Math.abs(hour - start),
      Math.abs(hour - end),
      24 - Math.abs(hour - start),
      24 - Math.abs(hour - end),
    );
    return Math.min(1, dist / 6);
  }
  // overnight window
  if (hour >= start || hour < end) return 0;
  return Math.min(1, Math.min(Math.abs(hour - end), Math.abs(hour - start)) / 6);
}

export function assessTrust(input: TrustInput): TrustAssessment {
  const factors: RiskFactor[] = [];

  // 1. Identity assurance (behavioural biometrics)
  const identitySeverity = clamp01(1 - input.biometricMatch);
  factors.push({
    key: "identity",
    label: "Identity assurance",
    weight: WEIGHTS.identity,
    value: identitySeverity,
    contribution: round(WEIGHTS.identity * identitySeverity),
    explanation:
      input.biometricMatch >= 0.85
        ? `Keystroke & mouse dynamics match the enrolled profile (${pct(input.biometricMatch)} confidence).`
        : `Live typing rhythm deviates from the enrolled profile — only ${pct(
            input.biometricMatch,
          )} match. The human at the keyboard may not be the credential owner.`,
  });

  // 2. Temporal context
  const temporalSeverity = offHoursSeverity(input.hourLocal, input.baselineHours);
  factors.push({
    key: "temporal",
    label: "Time-of-access",
    weight: WEIGHTS.temporal,
    value: temporalSeverity,
    contribution: round(WEIGHTS.temporal * temporalSeverity),
    explanation:
      temporalSeverity === 0
        ? `Access at ${fmtHour(input.hourLocal)} is inside the normal ${fmtHour(
            input.baselineHours[0],
          )}–${fmtHour(input.baselineHours[1])} window.`
        : `Access at ${fmtHour(input.hourLocal)} falls outside the normal ${fmtHour(
            input.baselineHours[0],
          )}–${fmtHour(input.baselineHours[1])} window.`,
  });

  // 3. Device posture
  const deviceSeverity = input.deviceKnown ? 0 : 1;
  factors.push({
    key: "device",
    label: "Device posture",
    weight: WEIGHTS.device,
    value: deviceSeverity,
    contribution: round(WEIGHTS.device * deviceSeverity),
    explanation: input.deviceKnown
      ? "Session originates from a managed, previously-seen device."
      : "Session originates from an unmanaged / never-before-seen device.",
  });

  // 4. Network & geo
  const netBase =
    input.network === "corp" ? 0 : input.network === "vpn" ? 0.25 : 0.7;
  const networkSeverity = clamp01(
    netBase + (input.geoAnomaly ? 0.3 : 0) + (input.impossibleTravel ? 0.5 : 0),
  );
  factors.push({
    key: "network",
    label: "Network & location",
    weight: WEIGHTS.network,
    value: networkSeverity,
    contribution: round(WEIGHTS.network * networkSeverity),
    explanation: buildNetworkExplanation(input),
  });

  // 5. Behavioural deviation
  const behaviourSeverity = clamp01(input.behaviourDeviation);
  factors.push({
    key: "behaviour",
    label: "Behavioural baseline",
    weight: WEIGHTS.behaviour,
    value: behaviourSeverity,
    contribution: round(WEIGHTS.behaviour * behaviourSeverity),
    explanation:
      behaviourSeverity < 0.25
        ? "Activity pattern is consistent with the 90-day behavioural baseline."
        : `Activity deviates from the 90-day baseline (${pct(
            behaviourSeverity,
          )} anomaly) — unusual resources, volume or sequence.`,
  });

  // 6. Action risk (weighted by sensitivity)
  const sensFactor = clamp01((input.sensitivityTouched - 1) / 4);
  const actionSeverity = clamp01(input.actionRisk * (0.5 + 0.5 * sensFactor));
  factors.push({
    key: "action",
    label: "Action risk",
    weight: WEIGHTS.action,
    value: actionSeverity,
    contribution: round(WEIGHTS.action * actionSeverity),
    explanation:
      actionSeverity < 0.2
        ? "Recent privileged actions are routine and low-impact."
        : `High-impact actions on sensitivity-${input.sensitivityTouched} assets (bulk reads, exports or config changes).`,
  });

  // 7. Deception (honeytoken) — definitive
  const honeySeverity = input.honeytokenHit ? 1 : 0;
  factors.push({
    key: "honeytoken",
    label: "Deception tripwire",
    weight: WEIGHTS.honeytoken,
    value: honeySeverity,
    contribution: round(WEIGHTS.honeytoken * honeySeverity),
    explanation: input.honeytokenHit
      ? "A decoy privileged credential / canary record was accessed. Legitimate users never touch these — this is a definitive insider signal."
      : "No deception assets have been touched.",
  });

  const totalPenalty = factors.reduce((s, f) => s + f.contribution, 0);
  const trust = clamp(Math.round(100 - totalPenalty), 0, 100);
  const tier = tierFor(trust);
  const decision = decisionFor(tier, input.honeytokenHit);

  const topDrivers = [...factors]
    .filter((f) => f.contribution > 0.5)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 3);

  return { trust, tier, decision, factors, topDrivers };
}

export function tierFor(trust: number): RiskTier {
  if (trust >= 80) return "trusted";
  if (trust >= 60) return "guarded";
  if (trust >= 40) return "elevated";
  if (trust >= 20) return "high";
  return "critical";
}

export function decisionFor(tier: RiskTier, honeytokenHit: boolean): PolicyDecision {
  if (honeytokenHit) return "freeze";
  switch (tier) {
    case "trusted":
      return "allow";
    case "guarded":
      return "monitor";
    case "elevated":
      return "step-up";
    case "high":
      return "throttle";
    case "critical":
      return "revoke";
  }
}

/* --- presentation helpers for tiers/decisions --- */

export const TIER_META: Record<
  RiskTier,
  { label: string; token: string; hint: string }
> = {
  trusted: { label: "Trusted", token: "trusted", hint: "Nominal — full access" },
  guarded: { label: "Guarded", token: "guarded", hint: "Watch — enhanced logging" },
  elevated: { label: "Elevated", token: "elevated", hint: "Step-up authentication" },
  high: { label: "High risk", token: "high", hint: "Throttle + session recording" },
  critical: { label: "Critical", token: "critical", hint: "Freeze / revoke access" },
};

export const DECISION_META: Record<
  PolicyDecision,
  { label: string; token: string }
> = {
  allow: { label: "Allow", token: "trusted" },
  monitor: { label: "Monitor", token: "guarded" },
  "step-up": { label: "Step-up MFA", token: "elevated" },
  throttle: { label: "Throttle + record", token: "high" },
  freeze: { label: "Freeze session", token: "critical" },
  revoke: { label: "Revoke access", token: "critical" },
};

/* --- small utils --- */
function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}
function clamp01(n: number) {
  return clamp(n, 0, 1);
}
function round(n: number) {
  return Math.round(n * 10) / 10;
}
function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}
function fmtHour(h: number) {
  const hr = ((h % 24) + 24) % 24;
  const suffix = hr < 12 ? "AM" : "PM";
  const disp = hr % 12 === 0 ? 12 : hr % 12;
  return `${disp}:00 ${suffix}`;
}
function buildNetworkExplanation(input: TrustInput): string {
  const parts: string[] = [];
  if (input.network === "corp") parts.push("corporate network");
  else if (input.network === "vpn") parts.push("VPN");
  else parts.push("untrusted external network");
  if (input.geoAnomaly) parts.push("from an unusual geography");
  if (input.impossibleTravel) parts.push("with an impossible-travel velocity anomaly");
  const lead = parts.join(", ");
  return `Connection over ${lead}.`;
}
