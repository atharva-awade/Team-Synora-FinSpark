# PRAHARI — प्रहरी

### Zero-Trust Insider-Threat & Privileged-Access Guardian

**FinSpark'26 · Bank of Maharashtra · Problem Statement 1 — Privileged Access Misuse & Insider Threat Detection**

> The insider is already inside. PRAHARI watches the **trust**, not just the login.

PRAHARI is a zero-trust guardian for privileged access. Instead of authenticating once at login, it continuously scores every privileged session with a live **Trust Engine** and drives automatic, risk-adaptive policy — *allow → step-up → throttle → freeze → revoke*. It blends five capabilities into one platform, anchored by **post-quantum cryptography**.

---

## The five differentiators

1. **Continuous behavioural biometrics** — keystroke & mouse dynamics captured live in-browser. Answers *"is it still you?"* on every keystroke, catching a compromised or handed-off admin session even when the credentials are perfectly valid. This is the signal legacy PAM (CyberArk / BeyondTrust / Delinea) does not have.
2. **AI semantic command-intent** — an LLM reads what a privileged user is *actually doing* and explains the risk in plain English, not just statistics.
3. **Deception honeytokens** — decoy admin credentials & canary records. Any access is a zero-false-positive insider signal.
4. **Post-quantum vault + immutable audit ledger** — credentials sealed with **ML-KEM-768** (NIST FIPS 203); every audit entry hash-chained (SHA3-256) and signed with **ML-DSA-65** (NIST FIPS 204). Even a domain admin who owns the box cannot rewrite history undetected, and nothing breaks on Q-Day.
5. **Threat graph** — collusion rings, lateral-movement paths, and separation-of-duties (toxic-combination) detection.

---

## The 90-second live demo

Open the console and press **“Simulate Insider Attack.”** The Demo Director runs a scripted, one-click insider-threat story across the whole product:

1. **Intrusion** — Rahul's `finacle_dba` credential is presented from an unmanaged device in Rotterdam at 02:14 IST, 9h after he badged out of Mumbai. Impossible travel + off-hours + unmanaged device → trust drops, step-up MFA demanded.
2. **Biometric mismatch** — the intruder clears the OTP, but the live keystroke rhythm matches Rahul's enrolled profile only 28%. Trust collapses → session throttled & recorded.
3. **Deception tripwire** — the intruder bulk-reads a canary VIP-accounts table → session **frozen** instantly, mid-query.
4. **Anti-forensics — blocked** — the intruder tries to rewrite the audit-log entry for their login. The PQC-signed hash chain breaks, ML-DSA verification fails, the forgery is rejected.
5. **Contained & explained** — access revoked, blast radius mapped, and a CERT-In-ready incident report auto-drafted with an explainable AI narrative. Dwell time: **< 40 seconds.**

---

## What's real vs simulated (we're honest about this)

**Real, runs live in the browser:**
- Behavioural-biometrics capture + scaled-Manhattan matching (`src/lib/biometrics.ts`)
- Post-quantum sign/verify (ML-DSA-65) & KEM (ML-KEM-768) via [`@noble/post-quantum`](https://github.com/paulmillr/noble-post-quantum) (`src/lib/pqc.ts`)
- SHA3-256 hash-chained, tamper-evident ledger + verification (`src/lib/ledger.ts`)
- Transparent, explainable trust-scoring engine (`src/lib/trust-engine.ts`)
- Honeytoken tripwire logic; policy state machine
- LLM incident narrative via Claude (`/api/narrative`) with an offline fallback so the demo never blocks

**Simulated (realistically seeded):** 90-day behavioural baselines, the live telemetry event stream, and anomaly-model scores. Production path: syslog/Kafka/SIEM ingest, IdP/PAM connectors, and models trained on real privileged-access logs.

---

## Architecture

![PRAHARI architecture](screenshots/architecture.png)

PRAHARI deploys **alongside** existing PAM/SIEM — it augments, it doesn't rip-and-replace.

---

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Zustand · React Flow (`@xyflow/react`) · `@noble/post-quantum` + `@noble/hashes` · `@anthropic-ai/sdk` (Claude) · lucide-react. Light theme by default with a full light/dark toggle. Deploys to Vercel.

---

## Quick start

```bash
npm install
npm run dev            # http://localhost:3000
```

Optional — live AI narratives (a strong fallback is used if unset):

```bash
# .env.local
ANTHROPIC_API_KEY=sk-ant-...
```

Then open the app, click **Launch console → Simulate Insider Attack**, and follow the Demo Director. Use the theme toggle (top-right) to switch light/dark.

Production build: `npm run build && npm run start`.

---

## How it maps to the evaluation criteria

| Criterion | How PRAHARI addresses it |
|---|---|
| **Business potential (40%)** | Automates RBI/CERT-In obligations (session recording, privileged-activity reporting, 2h/6h/21-day incident reports); cuts breach cost & SOC alert fatigue; audit/insurance readiness; deploys alongside existing PAM. |
| **Security (30%)** | Zero-trust continuous auth; PQC vault + immutable PQC-signed ledger; least-privilege/JIT; deception; tamper-evidence; harvest-now-decrypt-later defense. |
| **Uniqueness (15%)** | The blend — behavioural biometrics + semantic intent + deception + PQC ledger + trust engine in one product; continuous "is it still you?" auth. |
| **UX (5%)** | Premium console, one-click demo, plain-English narratives. |
| **Scalability (5%)** | Stateless compute, event-stream architecture, multi-branch/tenant, standard connectors. |
| **Ease (5%)** | Single all-TypeScript stack, Vercel deploy, no heavy infra. |

---

## Screenshots

| Command Center | Behavioural biometrics |
|---|---|
| ![](screenshots/command-center-light.png) | ![](screenshots/biometrics-light.png) |

| Quantum Vault & PQC ledger | Incident replay |
|---|---|
| ![](screenshots/vault-dark.png) | ![](screenshots/incident-light.png) |

---

<sub>Built for FinSpark'26. PRAHARI (प्रहरी) is Sanskrit/Hindi for "the sentinel."</sub>
