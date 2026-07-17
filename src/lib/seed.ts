import type {
  Alert,
  LedgerEntry,
  PrivilegedUser,
  Resource,
  Session,
  TelemetryEvent,
  VaultSecret,
} from "./types";
import { assessTrust, type TrustInput } from "./trust-engine";

/* ============================================================
   Seeded world for the demo. buildSeed(now) materialises a
   realistic Bank-of-Maharashtra-style privileged-access estate
   at a given clock so timestamps are stable & SSR-safe.
   ============================================================ */

export const USERS: PrivilegedUser[] = [
  {
    id: "u-rahul",
    name: "Rahul Deshpande",
    role: "Sr. Database Administrator",
    department: "Core Banking Operations",
    employment: "employee",
    initials: "RD",
    baselineHours: [9, 19],
    homeGeo: "Mumbai, IN",
    knownDevices: ["BOM-LT-4471"],
    usualResources: ["r-core-db", "r-reporting-db"],
  },
  {
    id: "u-aisha",
    name: "Aisha Khan",
    role: "Security Operations Analyst",
    department: "Cyber Defence Centre",
    employment: "employee",
    initials: "AK",
    baselineHours: [8, 20],
    homeGeo: "Pune, IN",
    knownDevices: ["BOM-LT-2210", "BOM-WS-9004"],
    usualResources: ["r-siem", "r-domain"],
  },
  {
    id: "u-vikram",
    name: "Vikram Nair",
    role: "Infrastructure SysAdmin (Domain Admin)",
    department: "IT Infrastructure",
    employment: "employee",
    initials: "VN",
    baselineHours: [10, 19],
    homeGeo: "Pune, IN",
    knownDevices: ["BOM-LT-3312"],
    usualResources: ["r-domain", "r-siem"],
  },
  {
    id: "u-meera",
    name: "Meera Iyer",
    role: "SWIFT Payments Operator",
    department: "Treasury & Payments",
    employment: "employee",
    initials: "MI",
    baselineHours: [9, 18],
    homeGeo: "Mumbai, IN",
    knownDevices: ["BOM-LT-7788"],
    usualResources: ["r-swift"],
  },
  {
    id: "u-deepak",
    name: "Deepak Rao",
    role: "ATM Switch Engineer (Vendor)",
    department: "Euronet — 3rd Party",
    employment: "vendor",
    initials: "DR",
    baselineHours: [11, 17],
    homeGeo: "Bengaluru, IN",
    knownDevices: ["VND-LT-0455"],
    usualResources: ["r-atm"],
  },
];

export const RESOURCES: Resource[] = [
  {
    id: "r-core-db",
    name: "Core Banking DB (Finacle)",
    type: "database",
    sensitivity: 5,
    description: "Primary customer accounts & ledger",
  },
  {
    id: "r-swift",
    name: "SWIFT Payment Gateway",
    type: "payment-gateway",
    sensitivity: 5,
    description: "Cross-border wire messaging (MT/MX)",
  },
  {
    id: "r-hsm",
    name: "HSM Key Vault",
    type: "hsm",
    sensitivity: 5,
    description: "Cryptographic key material & signing",
  },
  {
    id: "r-domain",
    name: "Active Directory Domain Controller",
    type: "domain-controller",
    sensitivity: 5,
    description: "Identity & privilege source of truth",
  },
  {
    id: "r-atm",
    name: "ATM Switch Console",
    type: "admin-console",
    sensitivity: 4,
    description: "ATM network transaction switching",
  },
  {
    id: "r-siem",
    name: "SIEM / Audit Log Store",
    type: "fileshare",
    sensitivity: 4,
    description: "Security telemetry & immutable audit",
  },
  {
    id: "r-reporting-db",
    name: "Regulatory Reporting DB",
    type: "database",
    sensitivity: 3,
    description: "RBI / MIS reporting warehouse",
  },
  // --- deception assets (honeytokens) ---
  {
    id: "r-decoy-admin",
    name: "shadow-admin$ (Decoy DA)",
    type: "admin-console",
    sensitivity: 5,
    description: "Decoy domain-admin console — deception tripwire",
    honeypot: true,
  },
  {
    id: "r-decoy-vip",
    name: "VIP Accounts (Canary)",
    type: "database",
    sensitivity: 5,
    description: "Canary high-net-worth records — deception tripwire",
    honeypot: true,
  },
];

export function resourceById(id?: string): Resource | undefined {
  return RESOURCES.find((r) => r.id === id);
}
export function userById(id: string): PrivilegedUser | undefined {
  return USERS.find((u) => u.id === id);
}

const MIN = 60_000;

/** Baseline live sessions (calm state before the attack story runs). */
interface SeedSessionSpec {
  id: string;
  userId: string;
  startedMinAgo: number;
  hourLocal: number;
  input: Omit<TrustInput, "baselineHours">;
  context: Session["context"];
}

const SESSION_SPECS: SeedSessionSpec[] = [
  {
    id: "s-rahul",
    userId: "u-rahul",
    startedMinAgo: 82,
    hourLocal: 14,
    context: {
      device: "BOM-LT-4471",
      deviceKnown: true,
      location: "Mumbai, IN",
      ip: "10.42.6.11",
      network: "corp",
      geoAnomaly: false,
      impossibleTravel: false,
    },
    input: {
      biometricMatch: 0.96,
      hourLocal: 14,
      deviceKnown: true,
      network: "corp",
      geoAnomaly: false,
      impossibleTravel: false,
      behaviourDeviation: 0.08,
      actionRisk: 0.15,
      sensitivityTouched: 5,
      honeytokenHit: false,
    },
  },
  {
    id: "s-aisha",
    userId: "u-aisha",
    startedMinAgo: 41,
    hourLocal: 15,
    context: {
      device: "BOM-LT-2210",
      deviceKnown: true,
      location: "Pune, IN",
      ip: "10.51.2.30",
      network: "corp",
      geoAnomaly: false,
      impossibleTravel: false,
    },
    input: {
      biometricMatch: 0.94,
      hourLocal: 15,
      deviceKnown: true,
      network: "corp",
      geoAnomaly: false,
      impossibleTravel: false,
      behaviourDeviation: 0.12,
      actionRisk: 0.2,
      sensitivityTouched: 4,
      honeytokenHit: false,
    },
  },
  {
    id: "s-meera",
    userId: "u-meera",
    startedMinAgo: 27,
    hourLocal: 15,
    context: {
      device: "BOM-LT-7788",
      deviceKnown: true,
      location: "Mumbai, IN",
      ip: "10.42.9.40",
      network: "corp",
      geoAnomaly: false,
      impossibleTravel: false,
    },
    input: {
      biometricMatch: 0.9,
      hourLocal: 15,
      deviceKnown: true,
      network: "corp",
      geoAnomaly: false,
      impossibleTravel: false,
      behaviourDeviation: 0.18,
      actionRisk: 0.35,
      sensitivityTouched: 5,
      honeytokenHit: false,
    },
  },
  {
    id: "s-vikram",
    userId: "u-vikram",
    startedMinAgo: 12,
    hourLocal: 20,
    context: {
      device: "BOM-LT-3312",
      deviceKnown: true,
      location: "Pune, IN",
      ip: "10.51.4.7",
      network: "vpn",
      geoAnomaly: false,
      impossibleTravel: false,
    },
    input: {
      biometricMatch: 0.88,
      hourLocal: 20,
      deviceKnown: true,
      network: "vpn",
      geoAnomaly: false,
      impossibleTravel: false,
      behaviourDeviation: 0.28,
      actionRisk: 0.3,
      sensitivityTouched: 5,
      honeytokenHit: false,
    },
  },
  {
    id: "s-deepak",
    userId: "u-deepak",
    startedMinAgo: 6,
    hourLocal: 15,
    context: {
      device: "VND-LT-0455",
      deviceKnown: true,
      location: "Bengaluru, IN",
      ip: "103.21.58.9",
      network: "vpn",
      geoAnomaly: false,
      impossibleTravel: false,
    },
    input: {
      biometricMatch: 0.83,
      hourLocal: 15,
      deviceKnown: true,
      network: "vpn",
      geoAnomaly: true,
      impossibleTravel: false,
      behaviourDeviation: 0.33,
      actionRisk: 0.4,
      sensitivityTouched: 4,
      honeytokenHit: false,
    },
  },
];

const BASELINE_EVENTS: Record<string, { kind: TelemetryEvent["kind"]; resourceId?: string; detail: string; severity: TelemetryEvent["severity"]; intent?: string; minAgo: number }[]> = {
  "s-rahul": [
    { kind: "login", detail: "Authenticated via SSO + FIDO2 key", severity: "info", minAgo: 82 },
    { kind: "query", resourceId: "r-core-db", detail: "SELECT COUNT(*) FROM daily_reconciliation WHERE branch='PUN-014'", severity: "info", intent: "Routine reconciliation check", minAgo: 63 },
    { kind: "query", resourceId: "r-reporting-db", detail: "Refresh MIS materialized view mv_branch_summary", severity: "info", intent: "Scheduled reporting", minAgo: 20 },
  ],
  "s-aisha": [
    { kind: "login", detail: "Authenticated via SSO + FIDO2 key", severity: "info", minAgo: 41 },
    { kind: "query", resourceId: "r-siem", detail: "Hunt: failed_privileged_logons last 24h", severity: "info", intent: "Threat hunting", minAgo: 30 },
  ],
  "s-meera": [
    { kind: "login", detail: "Authenticated via SSO + FIDO2 key", severity: "info", minAgo: 27 },
    { kind: "command", resourceId: "r-swift", detail: "Release queued MT103 batch (12 messages, dual-auth)", severity: "low", intent: "Authorised payment release", minAgo: 9 },
  ],
  "s-vikram": [
    { kind: "login", detail: "Authenticated via SSO (VPN)", severity: "info", minAgo: 12 },
    { kind: "config-change", resourceId: "r-domain", detail: "Add member SVC-BACKUP to group 'Backup Operators'", severity: "medium", intent: "Maintenance change", minAgo: 4 },
  ],
  "s-deepak": [
    { kind: "login", detail: "Vendor authenticated via time-boxed JIT grant", severity: "low", minAgo: 6 },
    { kind: "command", resourceId: "r-atm", detail: "Restart switch node ATM-SW-02", severity: "low", intent: "Approved maintenance", minAgo: 2 },
  ],
};

export interface SeedWorld {
  users: PrivilegedUser[];
  resources: Resource[];
  sessions: Session[];
  events: TelemetryEvent[];
  alerts: Alert[];
  vault: VaultSecret[];
  ledgerRaw: { ts: number; actor: string; action: string }[];
}

export function buildSeed(now: number): SeedWorld {
  const events: TelemetryEvent[] = [];
  const sessions: Session[] = SESSION_SPECS.map((spec) => {
    const user = userById(spec.userId)!;
    const input: TrustInput = { ...spec.input, baselineHours: user.baselineHours };
    const a = assessTrust(input);
    const evs = (BASELINE_EVENTS[spec.id] ?? []).map((e, i) => {
      const ev: TelemetryEvent = {
        id: `${spec.id}-e${i}`,
        ts: now - e.minAgo * MIN,
        sessionId: spec.id,
        kind: e.kind,
        resourceId: e.resourceId,
        detail: e.detail,
        severity: e.severity,
        intent: e.intent,
      };
      events.push(ev);
      return ev;
    });
    return {
      id: spec.id,
      userId: spec.userId,
      startedAt: now - spec.startedMinAgo * MIN,
      status: "active",
      context: spec.context,
      biometricMatch: spec.input.biometricMatch,
      behaviourDeviation: spec.input.behaviourDeviation,
      trust: a.trust,
      tier: a.tier,
      decision: a.decision,
      assessment: a,
      eventIds: evs.map((e) => e.id),
      honeytokenHit: false,
      peakSensitivity: spec.input.sensitivityTouched,
    } satisfies Session;
  });

  const alerts: Alert[] = [
    {
      id: "al-1",
      ts: now - 5 * MIN,
      sessionId: "s-deepak",
      userId: "u-deepak",
      severity: "medium",
      title: "Vendor session from unusual geography",
      reason: "ATM vendor connected from a new city IP block outside the pre-registered range.",
      tier: "guarded",
    },
    {
      id: "al-2",
      ts: now - 3 * MIN,
      sessionId: "s-vikram",
      userId: "u-vikram",
      severity: "low",
      title: "Privilege group modification after hours",
      reason: "Domain group membership changed at 8:04 PM, just outside the operator's normal window.",
      tier: "guarded",
    },
  ];

  const vault: VaultSecret[] = [
    { id: "v-core", name: "finacle_dba", owner: "u-rahul", resourceId: "r-core-db", ciphertext: "", kem: "ML-KEM-768", lastRotated: now - 3 * 24 * 60 * MIN, rotationDays: 7 },
    { id: "v-swift", name: "swift_operator", owner: "u-meera", resourceId: "r-swift", ciphertext: "", kem: "ML-KEM-768", lastRotated: now - 1 * 24 * 60 * MIN, rotationDays: 3 },
    { id: "v-domain", name: "domain_admin", owner: "u-vikram", resourceId: "r-domain", ciphertext: "", kem: "ML-KEM-768", lastRotated: now - 5 * 24 * 60 * MIN, rotationDays: 7 },
    { id: "v-hsm", name: "hsm_operator", owner: "u-aisha", resourceId: "r-hsm", ciphertext: "", kem: "ML-KEM-768", lastRotated: now - 2 * 24 * 60 * MIN, rotationDays: 14 },
  ];

  const ledgerRaw = [
    { ts: now - 90 * MIN, actor: "system", action: "GENESIS — PRAHARI audit ledger initialised (ML-DSA-65)" },
    { ts: now - 82 * MIN, actor: "u-rahul", action: "Session opened on Core Banking DB from BOM-LT-4471" },
    { ts: now - 41 * MIN, actor: "u-aisha", action: "Session opened on SIEM from BOM-LT-2210" },
    { ts: now - 27 * MIN, actor: "u-meera", action: "MT103 batch released (dual-authorised)" },
    { ts: now - 12 * MIN, actor: "u-vikram", action: "AD group 'Backup Operators' membership modified" },
    { ts: now - 6 * MIN, actor: "u-deepak", action: "Vendor JIT grant activated for ATM Switch (60 min TTL)" },
  ];

  return { users: USERS, resources: RESOURCES, sessions, events, alerts, vault, ledgerRaw };
}
