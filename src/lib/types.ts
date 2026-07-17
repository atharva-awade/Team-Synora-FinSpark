/* ============================================================
   PRAHARI domain model
   ============================================================ */

export type EmploymentType = "employee" | "contractor" | "vendor" | "admin";

export type RiskTier = "trusted" | "guarded" | "elevated" | "high" | "critical";

export type PolicyDecision =
  | "allow"
  | "monitor"
  | "step-up"
  | "throttle"
  | "freeze"
  | "revoke";

export type NetworkTrust = "corp" | "vpn" | "unmanaged";

export type ResourceType =
  | "database"
  | "payment-gateway"
  | "admin-console"
  | "fileshare"
  | "domain-controller"
  | "hsm";

export interface PrivilegedUser {
  id: string;
  name: string;
  role: string;
  department: string;
  employment: EmploymentType;
  initials: string;
  /** typical local working window, 24h */
  baselineHours: [number, number];
  homeGeo: string;
  knownDevices: string[];
  /** resources the user legitimately touches day-to-day */
  usualResources: string[];
}

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  /** business sensitivity, 1 (low) .. 5 (crown-jewel) */
  sensitivity: number;
  description: string;
  /** true = decoy/honeytoken system; any access is a definitive signal */
  honeypot?: boolean;
}

export type EventKind =
  | "login"
  | "mfa"
  | "command"
  | "query"
  | "file-access"
  | "config-change"
  | "export"
  | "privilege-escalation"
  | "honeytoken"
  | "policy"
  | "tamper";

export type Severity = "info" | "low" | "medium" | "high" | "critical";

export interface TelemetryEvent {
  id: string;
  ts: number;
  sessionId: string;
  kind: EventKind;
  resourceId?: string;
  /** the literal action / command / query text */
  detail: string;
  severity: Severity;
  /** semantic intent classification (may be filled by the LLM) */
  intent?: string;
  /** how much this action pushes risk up, 0..1 */
  actionRisk?: number;
}

export type SessionStatus =
  | "active"
  | "stepped-up"
  | "throttled"
  | "frozen"
  | "revoked"
  | "ended";

export interface SessionContext {
  device: string;
  deviceKnown: boolean;
  location: string;
  ip: string;
  network: NetworkTrust;
  geoAnomaly: boolean;
  impossibleTravel: boolean;
}

export interface Session {
  id: string;
  userId: string;
  startedAt: number;
  status: SessionStatus;
  context: SessionContext;
  /** live continuous-auth confidence that the right human is present, 0..1 */
  biometricMatch: number;
  /** deviation from the user's 90-day behavioural baseline, 0..1 */
  behaviourDeviation: number;
  trust: number;
  tier: RiskTier;
  decision: PolicyDecision;
  assessment?: TrustAssessment;
  eventIds: string[];
  honeytokenHit: boolean;
  /** highest resource sensitivity touched this session */
  peakSensitivity: number;
  /** part of the scripted attack story */
  scripted?: boolean;
}

export interface RiskFactor {
  key: string;
  label: string;
  /** max points this factor can subtract from trust */
  weight: number;
  /** severity 0..1 */
  value: number;
  /** weight * value, points removed from trust */
  contribution: number;
  explanation: string;
}

export interface TrustAssessment {
  trust: number;
  tier: RiskTier;
  decision: PolicyDecision;
  factors: RiskFactor[];
  /** headline drivers, most impactful first */
  topDrivers: RiskFactor[];
}

export interface Alert {
  id: string;
  ts: number;
  sessionId: string;
  userId: string;
  severity: Severity;
  title: string;
  reason: string;
  tier: RiskTier;
}

export interface LedgerEntry {
  index: number;
  ts: number;
  actor: string;
  action: string;
  /** hex sha3-256 of the entry payload */
  dataHash: string;
  prevHash: string;
  /** sha3-256 hash chaining dataHash + prevHash */
  hash: string;
  /** truncated ML-DSA-65 signature (hex) for display */
  signature: string;
  algo: string;
  /** set true after a tamper simulation to visualise a broken chain */
  tampered?: boolean;
}

export interface VaultSecret {
  id: string;
  name: string;
  owner: string;
  resourceId: string;
  /** KEM ciphertext preview (hex, truncated) */
  ciphertext: string;
  kem: string;
  lastRotated: number;
  rotationDays: number;
}

/* --- attack story orchestration --- */

export interface AttackScene {
  id: string;
  title: string;
  narratorLine: string;
  /** which console route the Demo Director should focus for this scene */
  focus: "console" | "session" | "vault" | "graph" | "incident";
  durationMs: number;
}
