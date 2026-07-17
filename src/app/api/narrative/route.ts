import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

/* ============================================================
   Explainable AI narrative endpoint.
   Given an incident timeline, Claude writes a concise, plain-
   English account a SOC analyst (or an auditor) can act on.
   If no ANTHROPIC_API_KEY is configured — or the call fails —
   we return a strong pre-written fallback so the live demo
   never blocks on the network.
   ============================================================ */

export const runtime = "nodejs";

const SYSTEM = `You are a senior cyber-defence analyst at an Indian bank's Security Operations Centre, writing for the CISO and for a CERT-In incident file.
Given a privileged-access incident timeline, write a crisp, factual, plain-English account.
Rules:
- 2 to 3 short paragraphs, no bullet lists, no preamble like "Here is".
- Explain WHAT happened, WHY PRAHARI flagged it (name the specific signals: behavioural-biometric mismatch, deception/honeytoken tripwire, impossible travel, off-hours, unmanaged device), and HOW it was contained.
- Be specific and grounded in the events provided; never invent data.
- Confident, calm, executive tone. Reference RBI/CERT-In reporting obligations where natural.`;

const FALLBACK = `At 02:14 IST, the privileged Core Banking credential "finacle_dba" — owned by DBA Rahul Deshpande — authenticated from an unmanaged device in Rotterdam, roughly nine hours after Rahul badged out of the Mumbai head office. The credentials were valid, but every contextual signal was wrong at once: off-hours, an unrecognised device, an untrusted network, and an impossible-travel velocity anomaly. PRAHARI lowered the session's trust score to the Elevated band and demanded step-up authentication.

The intruder cleared the OTP, but continuous behavioural biometrics told a different story: the live keystroke rhythm matched Rahul's enrolled profile only 28% — the signal legacy PAM cannot see. Trust collapsed to the High band and the session was throttled and recorded frame-by-frame. Moments later the actor ran a bulk read against what appeared to be high-value VIP accounts — in reality a canary planted by PRAHARI. Because legitimate staff never touch deception assets, this was a zero-false-positive confirmation of an insider threat, and the session was frozen instantly, mid-query.

The intruder then attempted to rewrite the audit-log entry for their own login to cover their tracks. The ledger is hash-chained and each entry is signed with post-quantum ML-DSA-65, so the edit broke the chain and failed signature verification; the forged record was rejected and the true entry preserved. PRAHARI revoked access, rotated the credential, mapped the blast radius, and auto-compiled a CERT-In-ready incident report well inside the six-hour reporting window. Total attacker dwell time: under 40 seconds.`;

function buildUserPrompt(context: unknown): string {
  return `Incident context (JSON):\n${JSON.stringify(context, null, 2)}\n\nWrite the incident narrative.`;
}

export async function POST(req: Request) {
  let context: unknown = {};
  try {
    const body = await req.json();
    context = body?.context ?? {};
  } catch {
    /* ignore malformed body — fall through to fallback */
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ source: "fallback", text: FALLBACK });
  }

  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      system: SYSTEM,
      messages: [{ role: "user", content: buildUserPrompt(context) }],
    });
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return NextResponse.json({ source: "live", text: text || FALLBACK });
  } catch {
    return NextResponse.json({ source: "fallback", text: FALLBACK });
  }
}
