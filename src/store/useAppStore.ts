"use client";

import { create } from "zustand";
import type {
  Alert,
  LedgerEntry,
  PrivilegedUser,
  Resource,
  Session,
  TelemetryEvent,
  VaultSecret,
} from "@/lib/types";
import { buildSeed, RESOURCES, USERS, userById } from "@/lib/seed";
import {
  appendEntry,
  buildSignedLedger,
  tamperEntry,
  verifyChain,
  type ChainVerdict,
} from "@/lib/ledger";
import { kemWrap, pqcParams, type PqcParams } from "@/lib/pqc";
import { assessTrust, type TrustInput } from "@/lib/trust-engine";
import type { BioProfile } from "@/lib/biometrics";
import {
  ATTACK_SCENES,
  IMPERSONATED_USER_ID,
  OMEGA_CONTEXT,
  OMEGA_ID,
  type AttackScene,
} from "@/lib/attack-script";

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${seq++}`;

const OMEGA_BASE: Omit<TrustInput, "baselineHours"> = {
  biometricMatch: 0.88,
  hourLocal: 2,
  deviceKnown: false,
  network: "unmanaged",
  geoAnomaly: true,
  impossibleTravel: true,
  behaviourDeviation: 0.35,
  actionRisk: 0.2,
  sensitivityTouched: 5,
  honeytokenHit: false,
};

interface AppState {
  initialized: boolean;
  now: number;

  users: PrivilegedUser[];
  resources: Resource[];
  sessions: Session[];
  events: TelemetryEvent[];
  alerts: Alert[];
  ledger: LedgerEntry[];
  ledgerRaw: { ts: number; actor: string; action: string }[];
  vault: VaultSecret[];
  pqc: PqcParams | null;
  chainVerdict: ChainVerdict | null;

  selectedSessionId: string | null;
  bioProfile: BioProfile | null;
  liveMatch: number | null;

  attackStep: number; // 0 = idle
  attackRunning: boolean;
  incidentReady: boolean;
  omegaLedgerIndex: number | null;

  init: () => void;
  tick: () => void;
  ambientTick: () => void;
  selectSession: (id: string | null) => void;
  setBioProfile: (p: BioProfile | null) => void;
  setLiveMatch: (m: number | null) => void;

  advanceAttack: () => AttackScene | null;
  setAttackRunning: (r: boolean) => void;
  resetWorld: () => void;

  verifyLedger: () => ChainVerdict;
  tamperLedger: (index: number, newAction?: string) => void;
  restoreLedger: () => void;
  overrideDecision: (sessionId: string, status: Session["status"]) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  now: 0,
  users: USERS,
  resources: RESOURCES,
  sessions: [],
  events: [],
  alerts: [],
  ledger: [],
  ledgerRaw: [],
  vault: [],
  pqc: null,
  chainVerdict: null,
  selectedSessionId: null,
  bioProfile: null,
  liveMatch: null,
  attackStep: 0,
  attackRunning: false,
  incidentReady: false,
  omegaLedgerIndex: null,

  init: () => {
    if (get().initialized) return;
    const now = Date.now();
    const world = buildSeed(now);
    const ledger = buildSignedLedger(world.ledgerRaw);
    const vault = world.vault.map((v) => ({ ...v, ciphertext: kemWrap().ciphertext }));
    set({
      initialized: true,
      now,
      sessions: world.sessions,
      events: world.events,
      alerts: world.alerts,
      ledger,
      ledgerRaw: world.ledgerRaw,
      vault,
      pqc: pqcParams(),
      chainVerdict: verifyChain(ledger),
    });
  },

  tick: () => set({ now: Date.now() }),

  ambientTick: () => {
    const s = get();
    if (s.attackRunning || !s.initialized) return;
    const candidates = s.sessions.filter((se) => !se.scripted && se.status === "active");
    if (!candidates.length) return;
    const sess = candidates[Math.floor(Math.random() * candidates.length)];
    const user = userById(sess.userId);
    const res = user?.usualResources[0];
    const pool: Omit<TelemetryEvent, "id" | "ts" | "sessionId">[] = [
      { kind: "query", resourceId: res, detail: "SELECT status FROM batch_jobs WHERE state='RUNNING'", severity: "info", intent: "Routine monitoring" },
      { kind: "file-access", resourceId: res, detail: "Opened reconciliation report (read-only)", severity: "info", intent: "Approved read" },
      { kind: "command", resourceId: res, detail: "show session metrics --last 5m", severity: "info", intent: "Health check" },
      { kind: "query", resourceId: res, detail: "SELECT COUNT(*) FROM pending_approvals", severity: "info", intent: "Workflow check" },
      { kind: "mfa", detail: "Re-verified step-up token (FIDO2)", severity: "low", intent: "Continuous auth" },
    ];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const ev: TelemetryEvent = { id: uid("amb"), ts: Date.now(), sessionId: sess.id, ...pick };
    set({ events: [ev, ...s.events].slice(0, 160), now: Date.now() });
  },

  selectSession: (id) => set({ selectedSessionId: id }),
  setBioProfile: (p) => set({ bioProfile: p }),
  setLiveMatch: (m) => set({ liveMatch: m }),
  setAttackRunning: (r) => set({ attackRunning: r }),

  advanceAttack: () => {
    const state = get();
    const nextStep = state.attackStep + 1;
    const scene = ATTACK_SCENES[nextStep - 1];
    if (!scene) return null;

    const now = Date.now();
    const user = userById(IMPERSONATED_USER_ID)!;
    const patch: Partial<AppState> = { attackStep: nextStep };
    const events = [...state.events];
    const alerts = [...state.alerts];
    let ledger = state.ledger;
    const ledgerRaw = [...state.ledgerRaw];
    let sessions = [...state.sessions];
    let omegaLedgerIndex = state.omegaLedgerIndex;

    const appendLedger = (raw: { ts: number; actor: string; action: string }) => {
      ledger = appendEntry(ledger, raw);
      ledgerRaw.push(raw);
    };

    const pushEvent = (e: Omit<TelemetryEvent, "id" | "ts" | "sessionId">) =>
      events.unshift({ id: uid("e"), ts: now, sessionId: OMEGA_ID, ...e });
    const pushAlert = (a: Omit<Alert, "id" | "ts" | "sessionId" | "userId">) =>
      alerts.unshift({ id: uid("al"), ts: now, sessionId: OMEGA_ID, userId: IMPERSONATED_USER_ID, ...a });

    // recompute omega trust with scene-specific inputs
    const applyTrust = (
      override: Partial<Omit<TrustInput, "baselineHours">>,
      status: Session["status"],
    ) => {
      const input: TrustInput = { ...OMEGA_BASE, ...override, baselineHours: user.baselineHours };
      const a = assessTrust(input);
      const existing = sessions.find((s) => s.id === OMEGA_ID);
      const base: Session = existing ?? {
        id: OMEGA_ID,
        userId: IMPERSONATED_USER_ID,
        startedAt: now,
        status,
        context: OMEGA_CONTEXT,
        biometricMatch: input.biometricMatch,
        behaviourDeviation: input.behaviourDeviation,
        trust: a.trust,
        tier: a.tier,
        decision: a.decision,
        assessment: a,
        eventIds: [],
        honeytokenHit: input.honeytokenHit,
        peakSensitivity: input.sensitivityTouched,
        scripted: true,
      };
      const updated: Session = {
        ...base,
        status,
        biometricMatch: input.biometricMatch,
        behaviourDeviation: input.behaviourDeviation,
        trust: a.trust,
        tier: a.tier,
        decision: a.decision,
        assessment: a,
        honeytokenHit: input.honeytokenHit,
        peakSensitivity: Math.max(base.peakSensitivity, input.sensitivityTouched),
      };
      sessions = existing
        ? sessions.map((s) => (s.id === OMEGA_ID ? updated : s))
        : [updated, ...sessions];
    };

    switch (scene.id) {
      case "intrusion": {
        applyTrust({}, "stepped-up");
        pushEvent({
          kind: "login",
          resourceId: "r-core-db",
          detail: "Credential 'finacle_dba' presented from UNKNOWN-DEV-0x7F (Rotterdam, NL)",
          severity: "high",
          intent: "Off-hours privileged login",
        });
        pushAlert({
          severity: "high",
          title: "Impossible-travel privileged login",
          reason:
            "finacle_dba authenticated from Rotterdam at 02:14 IST — 9h after badging out of Mumbai HQ. Step-up authentication demanded.",
          tier: "elevated",
        });
        appendLedger({
          ts: now,
          actor: "finacle_dba*",
          action: "Session opened on Core Banking DB from UNKNOWN-DEV-0x7F (Rotterdam, NL)",
        });
        omegaLedgerIndex = ledger.length - 1;
        break;
      }
      case "biometric": {
        applyTrust({ biometricMatch: 0.28, behaviourDeviation: 0.6, actionRisk: 0.5 }, "throttled");
        pushEvent({
          kind: "query",
          resourceId: "r-core-db",
          detail: "SELECT username, pwd_hash, role FROM admin_users; -- (privileged enumeration)",
          severity: "high",
          intent: "Privileged account enumeration",
        });
        pushEvent({
          kind: "command",
          resourceId: "r-domain",
          detail: "net group \"Domain Admins\" /domain",
          severity: "high",
          intent: "Lateral-movement reconnaissance",
        });
        pushAlert({
          severity: "high",
          title: "Behavioural biometric mismatch",
          reason:
            "Keystroke dynamics diverge from Rahul's enrolled profile (identity assurance 28%). Session throttled and recorded.",
          tier: "high",
        });
        appendLedger({
          ts: now,
          actor: "finacle_dba*",
          action: "admin_users enumerated (username, pwd_hash) + Domain Admins recon",
        });
        break;
      }
      case "deception": {
        applyTrust({ biometricMatch: 0.26, behaviourDeviation: 0.7, actionRisk: 0.95, honeytokenHit: true }, "frozen");
        pushEvent({
          kind: "honeytoken",
          resourceId: "r-decoy-vip",
          detail: "SELECT * FROM vip_accounts WHERE balance > 50000000 ORDER BY balance DESC",
          severity: "critical",
          intent: "Bulk exfiltration of canary high-value records",
        });
        pushAlert({
          severity: "critical",
          title: "Deception tripwire — canary records accessed",
          reason:
            "A decoy VIP-accounts canary was queried in bulk. Legitimate users never touch deception assets. Session frozen mid-query.",
          tier: "critical",
        });
        appendLedger({
          ts: now,
          actor: "finacle_dba*",
          action: "Canary VIP records accessed — deception tripwire fired; session FROZEN",
        });
        break;
      }
      case "antiforensics": {
        applyTrust({ biometricMatch: 0.26, behaviourDeviation: 0.7, actionRisk: 0.95, honeytokenHit: true }, "frozen");
        pushEvent({
          kind: "tamper",
          resourceId: "r-siem",
          detail: "DELETE FROM audit_log WHERE actor='finacle_dba' AND ts > NOW()-INTERVAL '1h'",
          severity: "critical",
          intent: "Anti-forensic audit-log tampering",
        });
        if (omegaLedgerIndex != null) {
          ledger = tamperEntry(ledger, omegaLedgerIndex, "Routine automated health-check — no anomaly");
        }
        pushAlert({
          severity: "critical",
          title: "Audit-log tamper attempt — BLOCKED",
          reason:
            "An edit to a signed ledger entry broke the hash chain and failed ML-DSA-65 verification. The forged record was rejected and the true entry preserved.",
          tier: "critical",
        });
        break;
      }
      case "containment": {
        applyTrust({ biometricMatch: 0.26, behaviourDeviation: 0.7, actionRisk: 0.95, honeytokenHit: true }, "revoked");
        pushEvent({
          kind: "policy",
          detail: "Access REVOKED · credential 'finacle_dba' rotated · incident INC-2026-0714 opened",
          severity: "critical",
          intent: "Automated containment",
        });
        appendLedger({
          ts: now,
          actor: "prahari",
          action: "Access revoked; finacle_dba rotated; CERT-In incident INC-2026-0714 opened",
        });
        patch.incidentReady = true;
        break;
      }
    }

    set({
      ...patch,
      now,
      events,
      alerts,
      ledger,
      ledgerRaw,
      sessions,
      omegaLedgerIndex,
      chainVerdict: verifyChain(ledger),
    });
    return scene;
  },

  resetWorld: () => {
    const now = Date.now();
    const world = buildSeed(now);
    const ledger = buildSignedLedger(world.ledgerRaw);
    const vault = world.vault.map((v) => ({ ...v, ciphertext: kemWrap().ciphertext }));
    set({
      now,
      sessions: world.sessions,
      events: world.events,
      alerts: world.alerts,
      ledger,
      ledgerRaw: world.ledgerRaw,
      vault,
      chainVerdict: verifyChain(ledger),
      attackStep: 0,
      attackRunning: false,
      incidentReady: false,
      omegaLedgerIndex: null,
      selectedSessionId: null,
    });
  },

  verifyLedger: () => {
    const v = verifyChain(get().ledger);
    set({ chainVerdict: v });
    return v;
  },

  tamperLedger: (index, newAction = "⚠ record edited by insider — “no anomaly detected”") => {
    const ledger = tamperEntry(get().ledger, index, newAction);
    set({ ledger, chainVerdict: verifyChain(ledger) });
  },

  restoreLedger: () => {
    const ledger = buildSignedLedger(get().ledgerRaw);
    set({ ledger, chainVerdict: verifyChain(ledger) });
  },

  overrideDecision: (sessionId, status) =>
    set((s) => ({
      sessions: s.sessions.map((sess) => (sess.id === sessionId ? { ...sess, status } : sess)),
    })),
}));

/* selectors */
export const selectSessionById = (id: string) => (s: AppState) =>
  s.sessions.find((sess) => sess.id === id);
export const selectSessionEvents = (id: string) => (s: AppState) =>
  s.events.filter((e) => e.sessionId === id);
