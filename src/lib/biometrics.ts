/* ============================================================
   Behavioural biometrics — keystroke dynamics.
   Real feature extraction (dwell / flight times) and a scaled-
   Manhattan distance matcher (Killourhy–Maxion style). This is
   the continuous "is it still you?" signal the big PAM vendors
   don't have — it catches a compromised or handed-off session
   even when the credentials are perfectly valid.
   ============================================================ */

export interface RawKeystroke {
  key: string;
  down: number;
  up: number;
}

export interface KeyFeatures {
  meanDwell: number;
  stdDwell: number;
  meanFlight: number;
  stdFlight: number;
  cps: number; // characters per second
  n: number;
}

export interface BioProfile {
  mean: number[];
  std: number[];
  samples: number;
}

const EPS = 1e-6;
export const ENROLL_PHRASE = "the quick brown fox jumps over 13 lazy dogs";
const FEATURE_LABELS = ["Dwell µ", "Dwell σ", "Flight µ", "Flight σ", "Speed"];

function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}
function std(xs: number[], m = mean(xs)): number {
  if (xs.length < 2) return 0;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

export function extractFeatures(strokes: RawKeystroke[]): KeyFeatures | null {
  const valid = strokes.filter((s) => s.up > s.down);
  if (valid.length < 6) return null;
  const dwell = valid.map((s) => s.up - s.down);
  const flight: number[] = [];
  for (let i = 1; i < valid.length; i++) {
    flight.push(Math.max(0, valid[i].down - valid[i - 1].up));
  }
  const dMean = mean(dwell);
  const fMean = mean(flight);
  const totalTime = valid[valid.length - 1].up - valid[0].down;
  const cps = totalTime > 0 ? (valid.length / totalTime) * 1000 : 0;
  return {
    meanDwell: dMean,
    stdDwell: std(dwell, dMean),
    meanFlight: fMean,
    stdFlight: std(flight, fMean),
    cps,
    n: valid.length,
  };
}

export function featureVector(f: KeyFeatures): number[] {
  return [f.meanDwell, f.stdDwell, f.meanFlight, f.stdFlight, f.cps];
}

export function buildProfile(vectors: number[][]): BioProfile {
  const dims = vectors[0]?.length ?? 5;
  const meanV: number[] = [];
  const stdV: number[] = [];
  for (let d = 0; d < dims; d++) {
    const col = vectors.map((v) => v[d]);
    const m = mean(col);
    meanV.push(m);
    // floor the std so a single enrolment sample still yields sane tolerances
    stdV.push(Math.max(std(col, m), Math.abs(m) * 0.18 + EPS));
  }
  return { mean: meanV, std: stdV, samples: vectors.length };
}

export interface MatchResult {
  confidence: number; // 0..1
  distance: number; // scaled-Manhattan
  perFeature: { label: string; z: number }[];
}

export function scoreAgainst(profile: BioProfile, f: KeyFeatures): MatchResult {
  const v = featureVector(f);
  const perFeature = v.map((x, d) => ({
    label: FEATURE_LABELS[d] ?? `f${d}`,
    z: Math.abs(x - profile.mean[d]) / (profile.std[d] + EPS),
  }));
  const distance = perFeature.reduce((a, p) => a + p.z, 0);
  // average z across features; ~1σ average → still a good match, ~3σ+ → stranger
  const avgZ = distance / v.length;
  const confidence = clamp01(Math.exp(-avgZ / 1.7));
  return { confidence, distance, perFeature };
}

/* ---------- mouse dynamics (secondary signal) ---------- */

export interface MousePoint {
  x: number;
  y: number;
  t: number;
}

export interface MouseFeatures {
  meanSpeed: number;
  speedVariability: number;
  straightness: number; // 0..1, higher = more direct movements
  points: number;
}

export function extractMouseFeatures(points: MousePoint[]): MouseFeatures | null {
  if (points.length < 10) return null;
  const speeds: number[] = [];
  let pathLen = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    const dt = Math.max(1, points[i].t - points[i - 1].t);
    const dist = Math.hypot(dx, dy);
    pathLen += dist;
    speeds.push(dist / dt);
  }
  const first = points[0];
  const last = points[points.length - 1];
  const netDist = Math.hypot(last.x - first.x, last.y - first.y);
  const m = mean(speeds);
  return {
    meanSpeed: m,
    speedVariability: std(speeds, m) / (m + EPS),
    straightness: pathLen > 0 ? clamp01(netDist / pathLen) : 0,
    points: points.length,
  };
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}
