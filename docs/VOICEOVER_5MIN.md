# PRAHARI — 5-minute demo voiceover (for ElevenLabs)

**How to use:** paste ONLY the text under "SCRIPT" into ElevenLabs. It's ~740 words ≈ 5:00 at a natural narration pace. If it runs short, lower ElevenLabs "Speed" slightly (0.92–0.95); if long, raise it. A calm, confident male or female "documentary / product" voice works best (e.g. a Studio voice at Stability ~50, Similarity ~75).

**Pronunciation:** PRAHARI = "pra-HA-ree". Synora = "si-NOR-ah". finacle_dba is read "finacle D-B-A". ML-DSA-65 is read "M-L-D-S-A sixty-five". CERT-In = "cert-in".

**Sync tip (screen recording):** the paragraphs map 1:1 to the demo — landing, command center, then the five attack scenes, then the close. Start recording on the landing page and press "Simulate Insider Attack" as you reach the Command Center paragraph.

---

## SCRIPT

Every bank already trusts its administrators. That is the problem.

The most dangerous attacker in banking is not at the perimeter — they are already inside, holding valid credentials. An employee, a contractor, a vendor, or an admin whose login has been stolen. Traditional privileged-access tools, like CyberArk and BeyondTrust, check who you are once, at login, and then stop watching. But a valid credential in the wrong hands looks exactly like a normal day — and the audit logs meant to catch them can be edited by the very admins they are supposed to watch.

This is PRAHARI — the Sentinel. A zero-trust guardian for privileged access, built by Team Synora for FinSpark twenty-twenty-six. PRAHARI watches the trust, not just the login.

Instead of authenticating once, PRAHARI scores every privileged session continuously, in real time, and lets that score drive an automatic response — allow, step up, throttle, freeze, or revoke. It combines five things no single tool does today: continuous behavioural biometrics, an A-I that understands what a user is actually doing, deception honeytokens, a post-quantum tamper-evident audit ledger, and a live threat graph.

This is the Command Center. Every privileged session across the bank, scored live. A database administrator on the core banking system. A SWIFT payments operator. A domain admin. A third-party A-T-M vendor. Right now, every session is green, and trusted. Let us see what happens when an insider strikes. One click — simulate insider attack.

Two-fourteen in the morning. Rahul's privileged credential, finacle D-B-A, has just logged in — from an unmanaged device in Rotterdam. But Rahul badged out of the Mumbai head office nine hours ago. The credentials are perfectly valid, yet every context signal is wrong: off-hours, an unknown device, an untrusted network, and impossible travel. PRAHARI drops the trust score, and demands step-up authentication.

The intruder clears the one-time password. But PRAHARI is watching how they type. Continuous behavioural biometrics — the rhythm of keystrokes, the dwell and flight between keys — match Rahul's enrolled profile only twenty-eight percent. This is the signal that legacy tools simply cannot see. Trust collapses, and the session is throttled, and recorded, keystroke by keystroke.

Now the intruder goes for the crown jewels — a bulk read of what looks like high-value V-I-P accounts. But it is a canary. A decoy, planted by PRAHARI. Real staff never touch deception assets, so this is a definitive, zero-false-positive insider signal. Trust hits zero. The session is frozen instantly, mid-query.

Cornered, the attacker tries to cover their tracks — rewriting the audit-log entry for their own login. But every entry in PRAHARI's ledger is hash-chained, and signed with M-L-D-S-A sixty-five, a post-quantum signature. The edit breaks the chain, and fails verification — because the attacker cannot forge a lattice signature. Integrity violation at block six. The forgery is rejected, and the true record stands. And because our vault and ledger are quantum-safe today, they defeat harvest-now, decrypt-later attacks tomorrow.

In under forty seconds, PRAHARI has revoked access, rotated the credential, and mapped exactly what was touched — including the collusion and lateral-movement paths, on a live threat graph. Then it does something a security analyst would take hours to do. It writes the incident up, in plain English, and drafts a CERT-In-ready report, inside the mandatory six-hour window. No customer data was exposed. The entire attack — explained, and contained.

So why does this matter to a bank? PRAHARI turns the R-B-I Cyber Security Framework, and CERT-In reporting, from a burden into an automatic byproduct. It cuts the cost of a breach, and slashes the alert fatigue that overwhelms security teams — because deception gives near-zero false positives. It deploys alongside your existing P-A-M and SIEM — no rip-and-replace — and scales across every branch, every admin, and every vendor.

Behavioural biometrics. A-I intent. Deception. A post-quantum immutable ledger. And a live trust engine — all in one platform.

PRAHARI does not just detect the insider. It proves what happened. And it is ready for the quantum era.

We are Team Synora. Thank you.
