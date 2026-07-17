# PRAHARI — Live Demo Script (Grand Finale)

**Total time: ~4 minutes.** Run on a laptop, Chrome, full-screen. Everything runs locally — no network dependency except the (optional) AI narrative, which has an offline fallback. Rehearse once so the beats land.

---

## Before you walk on stage
- Open `http://localhost:3000` (or the Vercel URL) at the **landing page**.
- Confirm theme is **light** (toggle top-right). Zoom browser to ~110% for the room.
- Have a second tab on `/console/biometrics` ready for the interactive moment.
- If judges probe "is the crypto real?" — yes: `@noble/post-quantum`, NIST FIPS 203/204, executed in-browser. Show `src/lib/pqc.ts`.

---

## 0 · The hook (20s) — Landing page
> "Every bank already trusts its admins — that's the problem. The insider is already *inside*. CyberArk and BeyondTrust authenticate them at login and then stop watching. **PRAHARI watches the trust continuously, not just the login.**"

Click **Enter the Command Center.**

## 1 · Command Center (25s)
> "This is every privileged session across the bank, scored in real time. A DBA on the core banking DB, a SWIFT operator, a domain admin, a third-party ATM vendor. Each has a live **trust score** driving an automatic policy — allow, step-up, throttle, freeze, or revoke. Green today. Watch what happens when an insider strikes."

Press **“Simulate Insider Attack”** (top-right). The **Demo Director** takes over and narrates each scene — you just talk over it.

## 2 · Intrusion (Scene 1)
> "02:14 in the morning. Rahul's privileged `finacle_dba` credential logs in — from an *unmanaged device in Rotterdam*. He badged out of Mumbai nine hours ago. The credentials are valid, but every context signal is wrong: off-hours, unknown device, untrusted network, impossible travel. Trust drops to Elevated, and PRAHARI demands step-up MFA."

*(A new red "credential reuse" session appears at the top, sorted to the worst risk.)*

## 3 · Behavioural biometric mismatch (Scene 2) — **the wedge**
Director navigates to the live session.
> "The attacker clears the OTP. But PRAHARI is watching *how* they type. Continuous behavioural biometrics — keystroke rhythm, dwell and flight times — match Rahul's enrolled profile only **28%**. This is the signal no PAM vendor has. Trust collapses; the session is throttled and recorded."

**Optional interactive wow (30s):** open `/console/biometrics` in the other tab, type the phrase 3× to enrol, then hit **"Simulate impostor"** — the match gauge drops to red. *"That's a real matcher, running on your keystrokes, right now."*

## 4 · Deception tripwire (Scene 3) — **zero false positives**
> "The intruder pivots to the crown jewels and bulk-reads what looks like high-value VIP accounts. It's a **canary** we planted. Real staff never touch deception assets — so this is a *definitive* insider signal. Trust floors at zero. The session is **frozen**, mid-query."

## 5 · Anti-forensics, blocked (Scene 4) — **the quantum-safe moment**
Director navigates to the **Quantum Vault**.
> "Now the attacker tries to cover their tracks — rewriting the audit-log entry for their own login. But our ledger is hash-chained and every entry is signed with **ML-DSA-65, a post-quantum signature**. The edit breaks the chain and fails verification — the attacker can't forge a lattice signature. **Integrity violation at block #6.** The forgery is rejected; the true record stands."

Point at the red "tampered" blocks and the broken-chain icon. Click **Verify chain** to re-run it live. *(Optionally toggle the Q-Day switch: "and none of this breaks when quantum computers arrive.")*

## 6 · Contained & explained (Scene 5) — **the business close**
Director navigates to **Incident Replay**.
> "Access revoked, credential rotated, blast radius mapped — and PRAHARI writes the incident up in plain English and drafts the **CERT-In report inside the 6-hour window**. Total attacker dwell time: under 40 seconds."

Click **Download CERT-In report** to show the auto-generated artifact.

## 7 · The one-liner close (15s)
> "Behavioural biometrics, AI intent, deception, a post-quantum immutable ledger, and a live trust engine — one platform that deploys *alongside* the bank's existing PAM. PRAHARI doesn't just detect the insider. It proves what happened, and it's ready for the quantum era. Thank you."

---

## Recovery notes (if something slips)
- **Skip/replay a scene:** use the Demo Director's ⏭ (next) and ↻ (restart) buttons. ⏸ pauses auto-advance so you can dwell.
- **Reset everything:** the **Reset** button (top-right) restores the calm baseline for a clean re-run.
- **AI narrative slow / offline:** it falls back instantly to a pre-written narrative — no dead air.
- **Threat Graph** (`/console/graph`) is a great extra if judges ask about collusion/lateral movement — the attack path lights up red during the run.
