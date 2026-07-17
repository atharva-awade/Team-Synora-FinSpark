import type { SessionContext } from "./types";

/* ============================================================
   The scripted insider-threat story the Demo Director runs.
   Five scenes take a valid-but-compromised privileged session
   from a foreign login → biometric mismatch → deception
   tripwire → anti-forensic tamper → contained + explained.
   Metadata lives here; the store applies concrete state deltas.
   ============================================================ */

export const OMEGA_ID = "s-omega";
export const IMPERSONATED_USER_ID = "u-rahul";

export const OMEGA_CONTEXT: SessionContext = {
  device: "UNKNOWN-DEV-0x7F",
  deviceKnown: false,
  location: "Rotterdam, NL",
  ip: "185.220.101.44",
  network: "unmanaged",
  geoAnomaly: true,
  impossibleTravel: true,
};

export type SceneId =
  | "intrusion"
  | "biometric"
  | "deception"
  | "antiforensics"
  | "containment";

export interface AttackScene {
  id: SceneId;
  step: number;
  title: string;
  narratorLine: string;
  detail: string;
  focus: "console" | "session" | "vault" | "graph" | "incident";
  /** ms the Demo Director dwells before auto-advancing */
  durationMs: number;
}

export const ATTACK_SCENES: AttackScene[] = [
  {
    id: "intrusion",
    step: 1,
    title: "Impossible-travel intrusion",
    narratorLine:
      "02:14 IST — Rahul's privileged credential 'finacle_dba' is presented from an unmanaged node in Rotterdam. He badged out of Mumbai HQ 9 hours ago.",
    detail:
      "Valid credentials, but the context is wrong on every axis: off-hours, unmanaged device, untrusted network, impossible travel. Trust drops to Elevated → step-up authentication is demanded.",
    focus: "console",
    durationMs: 8500,
  },
  {
    id: "biometric",
    step: 2,
    title: "Behavioural biometric mismatch",
    narratorLine:
      "The intruder clears the OTP — but as they type, PRAHARI is watching the keystroke rhythm. It doesn't match Rahul's enrolled profile.",
    detail:
      "Continuous behavioural biometrics collapse the identity-assurance score to 28%. This is the signal legacy PAM cannot see. Trust falls to High → the session is throttled and recorded frame-by-frame.",
    focus: "session",
    durationMs: 9000,
  },
  {
    id: "deception",
    step: 3,
    title: "Deception tripwire fires",
    narratorLine:
      "The intruder pivots to the crown jewels and runs a bulk read against what looks like high-value VIP accounts — a canary planted by PRAHARI.",
    detail:
      "Legitimate staff never touch deception assets, so this is a zero-false-positive insider signal. Trust floors at 0 → the session is frozen instantly, mid-query.",
    focus: "session",
    durationMs: 9000,
  },
  {
    id: "antiforensics",
    step: 4,
    title: "Anti-forensics — blocked",
    narratorLine:
      "To cover their tracks, the intruder tries to rewrite the audit log entry for their own login.",
    detail:
      "The ledger is hash-chained and every entry is signed with ML-DSA-65 (post-quantum). The edit breaks the chain and fails signature verification — the attacker cannot forge a lattice signature. The tamper is caught and the true record preserved.",
    focus: "vault",
    durationMs: 9500,
  },
  {
    id: "containment",
    step: 5,
    title: "Contained & explained",
    narratorLine:
      "Access revoked, blast radius mapped, and a CERT-In-ready incident report auto-compiled — in plain English.",
    detail:
      "PRAHARI reconstructs exactly what was touched, generates an explainable AI narrative, and drafts the RBI/CERT-In incident report inside the 6-hour reporting window. Total dwell time: under 40 seconds.",
    focus: "incident",
    durationMs: 10000,
  },
];
