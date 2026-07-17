# Fills the FinSpark PPTX template with PRAHARI content + visuals, preserving
# the template design (layouts, theme, fonts). Writes to a COPY.
from pptx import Presentation
from pptx.util import Inches, Pt

SRC = r"D:\Downloads\Finspark_Hackathon_Template.pptx"
OUT = r"D:\Downloads\Finspark_PRAHARI_Submission_v2.pptx"
REPO_DOCS = r"D:\Hackathons\FinSpark2\prahari\docs\Finspark_PRAHARI_Submission.pptx"
SHOTS = r"D:\Hackathons\FinSpark2\prahari\screenshots"

REPO = "github.com/atharva-awade/Team-Synora-FinSpark"
LIVE = "https://team-synora-finspark.vercel.app"     # confirm/replace after Vercel deploy
TEAM = "Team Synora"

import os
prs = Presentation(SRC)
slides = list(prs.slides)
SW = prs.slide_width

def body_shape(slide):
    best, area = None, -1
    for sh in slide.shapes:
        if not sh.has_text_frame:
            continue
        if sh.left is not None and sh.left > Inches(10):
            continue
        try:
            if sh.is_placeholder and sh.placeholder_format.idx == 0:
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

def img_center(slide, name, top_in, width_in):
    path = os.path.join(SHOTS, name)
    if not os.path.exists(path):
        print("  MISSING", name); return
    left = (SW - Inches(width_in)) / 2
    slide.shapes.add_picture(path, left, Inches(top_in), width=Inches(width_in))

def img_at(slide, name, left_in, top_in, width_in):
    path = os.path.join(SHOTS, name)
    if not os.path.exists(path):
        print("  MISSING", name); return
    slide.shapes.add_picture(path, Inches(left_in), Inches(top_in), width=Inches(width_in))

# ---- Slide 1 ----
for sh in slides[0].shapes:
    if not sh.has_text_frame: continue
    txt = sh.text_frame.text
    if "Presentation Template" in txt:
        ps = sh.text_frame.paragraphs
        if ps and ps[0].runs: ps[0].runs[0].text = "PRAHARI — The Sentinel"
        if len(ps) > 1 and ps[1].runs: ps[1].runs[0].text = "Zero-Trust Insider-Threat & Privileged-Access Guardian · FinSpark'26"
    elif "Your Team Name" in txt:
        lines = [f"Team Name :  {TEAM}",
                 "Team Bio :  Cybersecurity + full-stack builders — FinSpark'26, Problem Statement 1",
                 "Date :  17 July 2026"]
        for i, p in enumerate(sh.text_frame.paragraphs):
            if i < len(lines) and p.runs:
                p.runs[0].text = lines[i]
                for extra in p.runs[1:]: extra.text = ""

# ---- 2 Problem Statement ----
set_lines(body_shape(slides[1]), [
    "Problem Statement 1 — Privileged Access Misuse & Insider Threat Detection. Insiders (employees, contractors, vendors, admins) already hold legitimate access, so signature-based tools miss them; the only reliable tell is behaviour.",
    "RBI's Cyber Security Framework mandates PAM, session recording and real-time privileged monitoring — and names these as the exact controls banks most often fail at.",
    "We chose it because it is the highest-impact, least-solved risk in banking: valid credentials, hidden intent. And with 'harvest-now, decrypt-later' looming, the vault and audit trail protecting the crown jewels must be quantum-safe today.",
], size=15, bullet=False)

# ---- 3 Pre-Requisite ----
set_lines(body_shape(slides[2]), [
    "Node.js 18+ and a modern browser — all crypto & biometrics run client-side.",
    "Optional ANTHROPIC_API_KEY for live AI narratives (graceful offline fallback included).",
    "Seeded synthetic dataset: privileged users, critical banking systems & a scripted attack timeline.",
    "Production feeds (read-only): IdP, PAM, SIEM/syslog, EDR — no endpoint agent required.",
    "No external database — runs on Vercel or on-prem / air-gapped.",
], size=15)

# ---- 4 Tools ----
set_lines(body_shape(slides[3]), [
    "Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion.",
    "@noble/post-quantum — ML-KEM-768 & ML-DSA-65 (NIST FIPS 203 / 204); @noble/hashes (SHA3-256).",
    "@anthropic-ai/sdk (Claude) — explainable AI narratives & command-intent analysis.",
    "Zustand (state), React Flow (threat graph), lucide-react (icons).",
    "References: RBI Cyber Security Framework; CERT-In directions; NIST FIPS 203/204/205; CMU CERT Insider-Threat dataset.",
], size=14)

# ---- 5 Supporting docs -> attack-flow infographic ----
set_lines(body_shape(slides[4]), [
    "Core logic flow — the governed response to a compromised privileged credential (also see the live 'Demo Director' walkthrough in /docs):",
], size=14, bullet=False)
img_center(slides[4], "attack-flow.png", top_in=3.05, width_in=12.4)

# ---- 6 Key Differentiators ----
set_lines(body_shape(slides[5]), [
    "Continuous behavioural biometrics ('is it still you?') — the signal CyberArk / BeyondTrust / Delinea lack.",
    "Deception honeytokens → zero-false-positive insider detection.",
    "Post-quantum, tamper-evident audit ledger — even domain admins cannot rewrite history.",
    "Explainable AI narratives + auto-drafted CERT-In / RBI incident reports.",
    "Adoption: deploy ALONGSIDE existing PAM/SIEM (read-only) → pilot on crown-jewel systems → expand to all admins, branches & vendors.",
], size=14)

# ---- 7 GitHub + diagrams -> architecture thumbnail ----
set_lines(body_shape(slides[6]), [
    f"Repository:  {REPO}",
    f"Live demo:  {LIVE}",
    "Runs fully in-browser — press 'Simulate Insider Attack' for the whole story in 90 seconds.",
], size=15, bullet=False)
img_center(slides[6], "architecture.png", top_in=3.35, width_in=9.6)

# ---- 8 Business ----
set_lines(body_shape(slides[7]), [
    "Automates RBI / CERT-In compliance: session recording, privileged-activity reporting, 2h / 6h / 21-day incident reports.",
    "Cuts breach cost (avg Indian data breach ≈ ₹19.5 cr, IBM 2024) and slashes SOC alert fatigue via zero-false-positive deception.",
    "Audit- and cyber-insurance-ready; strong fit for PSU banks, RRBs & cooperative banks.",
    "Expansion: every critical admin system, all branches, third-party vendors; SaaS or on-prem licensing.",
], size=15)

# ---- 9 Uniqueness -> threat graph screenshot ----
set_lines(body_shape(slides[8]), [
    "Not another anomaly dashboard — a live TRUST engine that drives automatic response.",
    "The blend: biometrics + AI intent + deception + PQC immutable ledger + collusion graph, in ONE product.",
    "Continuous, in-session 'is it still you?' auth — catches valid-credential compromise incumbents miss.",
], size=14)
img_center(slides[8], "graph-light.png", top_in=3.25, width_in=6.6)

# ---- 10 UX -> command center screenshot ----
set_lines(body_shape(slides[9]), [
    "Premium mission-control console with a full light / dark theme toggle.",
    "One-click 'Simulate Insider Attack' — the story unfolds across every screen in 90 seconds.",
    "Plain-English AI narratives; real-time trust gauges; guided Demo Director.",
], size=14)
img_center(slides[9], "command-center-light.png", top_in=3.2, width_in=6.8)

# ---- 11 Scalability ----
set_lines(body_shape(slides[10]), [
    "Stateless compute + event-stream architecture → scales to millions of concurrent sessions.",
    "Multi-branch / multi-tenant by design.",
    "Standard connectors (IdP, PAM, SIEM, syslog, Kafka) — no endpoint agents to roll out.",
    "Client-side crypto & biometrics offload the server; deploy on Vercel or on-prem.",
], size=15)

# ---- 12 Ease ----
set_lines(body_shape(slides[11]), [
    "Single all-TypeScript stack — one repository, one build.",
    "Vercel deploy in minutes, or containerised on-prem / air-gapped.",
    "No database to operate; the audit ledger is self-verifying.",
    "Augments existing PAM/SIEM — no rip-and-replace, minimal change management.",
], size=15)

# ---- 13 Security -> vault ledger screenshot ----
set_lines(body_shape(slides[12]), [
    "Zero-trust, least-privilege, continuous re-authentication of every privileged session.",
    "ML-KEM-768 vault + ML-DSA-65-signed, SHA3-256 hash-chained immutable ledger (tamper-evident).",
    "Defeats 'harvest-now, decrypt-later'; deception tripwires; risk-based freeze / revoke.",
], size=14)
img_center(slides[12], "vault-dark.png", top_in=3.2, width_in=7.2)

# ---- 14 Architecture -> full diagram ----
set_lines(body_shape(slides[13]), [
    "Identities → signal collection → trust engine → governed response → quantum-safe ledger. Deploys alongside existing PAM/SIEM.",
], size=12, bullet=False)
img_center(slides[13], "architecture.png", top_in=1.75, width_in=12.6)

# ---- 15 Screenshots + links ----
set_lines(body_shape(slides[14]), [
    f"Live demo video:  [ add link ]        Repository:  {REPO}",
    "SOC Command Center (live trust scoring) · Quantum Vault (PQC-signed ledger with tamper detection).",
], size=13, bullet=False)
img_at(slides[14], "command-center-light.png", left_in=0.5, top_in=2.7, width_in=6.0)
img_at(slides[14], "vault-dark.png", left_in=6.85, top_in=2.7, width_in=6.0)

# ---- 16 Thank you / team ----
for sh in slides[15].shapes:
    if not sh.has_text_frame: continue
    if sh.text_frame.text.strip().startswith("Add team member"):
        set_lines(sh, [
            f"{TEAM}  ·  [ add member names, roles & contact ]",
            f"PRAHARI — प्रहरी   ·   {REPO}",
        ], size=14, bullet=False)

prs.save(OUT)
try:
    prs.save(REPO_DOCS)
except Exception as e:
    print("repo-docs copy skipped:", e)
print("SAVED:", OUT)
