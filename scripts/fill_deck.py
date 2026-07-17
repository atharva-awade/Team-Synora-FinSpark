# Fills the FinSpark PPTX template with PRAHARI content — preserving the
# template's design (layouts, theme, fonts). Writes to a COPY.
from pptx import Presentation
from pptx.util import Inches, Pt
import copy, os

SRC = r"D:\Downloads\Finspark_Hackathon_Template.pptx"
OUT = r"D:\Downloads\Finspark_PRAHARI_Submission.pptx"
REPO_DOCS = r"D:\Hackathons\FinSpark2\prahari\docs\Finspark_PRAHARI_Submission.pptx"
SHOTS = r"D:\Hackathons\FinSpark2\prahari\screenshots"

REPO = "github.com/atharva-awade/prahari"       # <-- update if the repo name differs
LIVE = "https://prahari.vercel.app"              # <-- update after deploy

prs = Presentation(SRC)
slides = list(prs.slides)

def body_shape(slide):
    """Largest-area text box that is not the title placeholder or the corner logo."""
    best, area = None, -1
    for sh in slide.shapes:
        if not sh.has_text_frame:
            continue
        if sh.left is not None and sh.left > Inches(10):   # corner logo
            continue
        try:
            if sh.is_placeholder and sh.placeholder_format.idx == 0:  # title
                continue
        except Exception:
            pass
        a = (sh.width or 0) * (sh.height or 0)
        if a > area:
            best, area = sh, a
    return best

def set_lines(shape, lines, size=14, bullet=True):
    tf = shape.text_frame
    tf.word_wrap = True
    ref = tf.paragraphs[0]
    ref_size = ref.runs[0].font.size if ref.runs else None
    ref_color = None
    try:
        if ref.runs and ref.runs[0].font.color and ref.runs[0].font.color.type is not None:
            ref_color = ref.runs[0].font.color.rgb
    except Exception:
        ref_color = None
    tf.clear()
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(6)
        run = p.add_run()
        run.text = (("•  " + line) if bullet else line)
        run.font.size = Pt(size)
        if ref_color is not None:
            run.font.color.rgb = ref_color
        elif ref_size:
            run.font.size = ref_size if size is None else Pt(size)

def add_image(slide, path, left, top, width):
    if os.path.exists(path):
        slide.shapes.add_picture(path, Inches(left), Inches(top), width=Inches(width))

# ---- Slide 1: title + team fields ----
s1 = slides[0]
for sh in s1.shapes:
    if not sh.has_text_frame:
        continue
    txt = sh.text_frame.text
    if "Presentation Template" in txt:
        paras = sh.text_frame.paragraphs
        if paras and paras[0].runs:
            paras[0].runs[0].text = "PRAHARI — The Sentinel"
        if len(paras) > 1 and paras[1].runs:
            paras[1].runs[0].text = "Zero-Trust Insider-Threat & Privileged-Access Guardian · FinSpark'26"
    elif "Your Team Name" in txt:
        lines = ["Team Name :  [ your team name ]",
                 "Team Bio :  Cybersecurity + full-stack builders — FinSpark'26, Problem Statement 1",
                 "Date :  17 July 2026"]
        for i, p in enumerate(sh.text_frame.paragraphs):
            if i < len(lines) and p.runs:
                p.runs[0].text = lines[i]
                for extra in p.runs[1:]:
                    extra.text = ""

# ---- Content slides ----
set_lines(body_shape(slides[1]), [
    "Problem Statement 1 — Privileged Access Misuse & Insider Threat Detection. Insiders (employees, contractors, vendors, admins) already hold legitimate access, so signature-based tools miss them; the only reliable tell is behaviour.",
    "RBI's Cyber Security Framework mandates PAM, session recording and real-time privileged monitoring — and names these as the exact controls banks most often fail at.",
    "We chose it because it is the highest-impact, least-solved risk in banking: valid credentials, hidden intent. And with 'harvest-now, decrypt-later' looming, the vault and audit trail protecting the crown jewels must be quantum-safe today.",
], size=15, bullet=False)

set_lines(body_shape(slides[2]), [
    "Node.js 18+ and a modern browser — all crypto & biometrics run client-side.",
    "Optional ANTHROPIC_API_KEY for live AI narratives (graceful offline fallback included).",
    "Seeded synthetic dataset: privileged users, critical banking systems & a scripted attack timeline.",
    "Production feeds (read-only): IdP, PAM, SIEM/syslog, EDR — no endpoint agent required.",
    "No external database — runs on Vercel or on-prem / air-gapped.",
], size=15)

set_lines(body_shape(slides[3]), [
    "Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion.",
    "@noble/post-quantum — ML-KEM-768 & ML-DSA-65 (NIST FIPS 203 / 204); @noble/hashes (SHA3-256).",
    "@anthropic-ai/sdk (Claude) — explainable AI narratives & command-intent analysis.",
    "Zustand (state), React Flow (threat graph), lucide-react (icons).",
    "References: RBI Cyber Security Framework; CERT-In directions; NIST FIPS 203/204/205; CMU CERT Insider-Threat dataset.",
], size=14)

set_lines(body_shape(slides[4]), [
    "Trust-engine logic: transparent, additive risk model → score 0–100 → policy tier.",
    "Session flow: login → continuous biometrics + AI intent + context → risk-adaptive response.",
    "Ledger flow: event → SHA3-256 hash-chain → ML-DSA-65 signature → verify / tamper-detect.",
    "README, on-brand architecture diagram (slide 14) and a scene-by-scene demo script in /docs.",
], size=15)

set_lines(body_shape(slides[5]), [
    "Continuous behavioural biometrics ('is it still you?') — the signal CyberArk / BeyondTrust / Delinea lack.",
    "Deception honeytokens → zero-false-positive insider detection.",
    "Post-quantum, tamper-evident audit ledger — even domain admins cannot rewrite history.",
    "Explainable AI narratives + auto-drafted CERT-In / RBI incident reports.",
    "Adoption: deploy ALONGSIDE existing PAM/SIEM (read-only) → pilot on crown-jewel systems → expand to all admins, branches & vendors.",
], size=14)

set_lines(body_shape(slides[6]), [
    f"Repository:  {REPO}",
    f"Live demo:  {LIVE}",
    "Architecture diagram — slide 14.   Product screenshots — slide 15.",
    "Runs fully in-browser; press 'Simulate Insider Attack' to see the whole story in 90 seconds.",
], size=16, bullet=False)

set_lines(body_shape(slides[7]), [
    "Automates RBI / CERT-In compliance: session recording, privileged-activity reporting, 2h / 6h / 21-day incident reports.",
    "Cuts breach cost (avg Indian data breach ≈ ₹19.5 cr, IBM 2024) and slashes SOC alert fatigue via zero-false-positive deception.",
    "Audit- and cyber-insurance-ready; strong fit for PSU banks, RRBs & cooperative banks.",
    "Expansion: every critical admin system, all branches, third-party vendors; SaaS or on-prem licensing.",
], size=15)

set_lines(body_shape(slides[8]), [
    "Not another anomaly dashboard — a live TRUST engine that drives automatic response.",
    "The blend: behavioural biometrics + AI intent + deception + PQC immutable ledger + collusion graph, in ONE product.",
    "Continuous, in-session 'is it still you?' authentication — catches valid-credential compromise incumbents miss.",
    "Quantum-safe by design (NIST FIPS 203 / 204), not bolted on.",
], size=15)

set_lines(body_shape(slides[9]), [
    "Premium mission-control console with a full light / dark theme toggle.",
    "One-click 'Simulate Insider Attack' — the Demo Director tells the whole story in 90 seconds.",
    "Plain-English AI narratives — analysts act, they don't decode.",
    "Real-time trust gauges, animated PQC ledger, guided walkthrough — approachable for any SOC analyst.",
], size=15)

set_lines(body_shape(slides[10]), [
    "Stateless compute + event-stream architecture → scales to millions of concurrent sessions.",
    "Multi-branch / multi-tenant by design.",
    "Standard connectors (IdP, PAM, SIEM, syslog, Kafka) — no endpoint agents to roll out.",
    "Client-side crypto & biometrics offload the server; deploy on Vercel or on-prem.",
], size=15)

set_lines(body_shape(slides[11]), [
    "Single all-TypeScript stack — one repository, one build.",
    "Vercel deploy in minutes, or containerised on-prem / air-gapped.",
    "No database to operate; the audit ledger is self-verifying.",
    "Augments existing PAM/SIEM — no rip-and-replace, minimal change management.",
], size=15)

set_lines(body_shape(slides[12]), [
    "Zero-trust, least-privilege, continuous re-authentication of every privileged session.",
    "ML-KEM-768 credential vault + ML-DSA-65-signed, SHA3-256 hash-chained immutable audit ledger (tamper-evident).",
    "Defeats 'harvest-now, decrypt-later' — quantum-safe protection for crown-jewel systems.",
    "Deception tripwires; risk-based step-up / throttle / freeze / revoke; full session recording.",
    "Sensitive crypto runs client-side; no secrets leave the browser in the demo.",
], size=13)

# ---- Slide 14: architecture caption + image ----
set_lines(body_shape(slides[13]), [
    "Identities → PRAHARI intelligence core → risk-based response → quantum-safe trust anchor. Deploys alongside existing PAM/SIEM.",
], size=13, bullet=False)
add_image(slides[13], os.path.join(SHOTS, "architecture.png"), left=1.4, top=2.05, width=10.5)

# ---- Slide 15: screenshots + links ----
set_lines(body_shape(slides[14]), [
    f"Live demo video:  [ add link ]      Repository:  {REPO}",
    "Below: SOC Command Center (live trust) and the Quantum Vault (PQC-signed audit ledger with tamper detection).",
], size=13, bullet=False)
add_image(slides[14], os.path.join(SHOTS, "command-center-light.png"), left=0.5, top=2.6, width=6.0)
add_image(slides[14], os.path.join(SHOTS, "vault-dark.png"), left=6.85, top=2.6, width=6.0)

# ---- Slide 16: thank you / team ----
s16 = slides[15]
for sh in s16.shapes:
    if not sh.has_text_frame:
        continue
    t = sh.text_frame.text
    if t.strip().startswith("Add team member"):
        set_lines(sh, [
            "[ Add team member names, roles & contact details ]",
            f"PRAHARI — प्रहरी   ·   {REPO}",
        ], size=14, bullet=False)

prs.save(OUT)
try:
    prs.save(REPO_DOCS)
except Exception as e:
    print("repo-docs copy skipped:", e)
print("SAVED:", OUT)
print("SLIDES:", len(slides))
