"use client";

export interface NarrativeResult {
  source: "live" | "fallback";
  text: string;
}

const CLIENT_FALLBACK =
  "PRAHARI detected a valid-but-compromised privileged session: an off-hours login from an unmanaged foreign device, a behavioural-biometric mismatch against the enrolled profile, and a deception-tripwire hit on a canary record. The session was frozen mid-query, an audit-log tamper attempt was rejected by the post-quantum signed ledger, and access was revoked with a CERT-In-ready report compiled inside the six-hour window.";

export async function fetchNarrative(context: unknown): Promise<NarrativeResult> {
  try {
    const res = await fetch("/api/narrative", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "incident", context }),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as NarrativeResult;
    return { source: data.source ?? "fallback", text: data.text ?? CLIENT_FALLBACK };
  } catch {
    return { source: "fallback", text: CLIENT_FALLBACK };
  }
}
