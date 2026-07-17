import type { LedgerEntry } from "./types";
import { dsaSign, dsaVerify, sha3Hex } from "./pqc";

/* ============================================================
   Immutable, quantum-safe audit ledger.
   Each entry is (a) hash-chained to its predecessor and
   (b) signed with ML-DSA-65. Any edit — even by a domain admin
   who owns the box — breaks the chain and fails signature
   verification, because the attacker cannot forge a lattice
   signature without the secret key. This gives banks a
   forensically sound, CERT-In-grade audit trail.
   ============================================================ */

export const GENESIS_PREV = "0".repeat(64);

interface RawEntry {
  ts: number;
  actor: string;
  action: string;
}

function dataPayload(index: number, e: RawEntry): string {
  return JSON.stringify({ index, ts: e.ts, actor: e.actor, action: e.action });
}
function chainPayload(dataHash: string, prevHash: string): string {
  return `${dataHash}|${prevHash}`;
}

export function buildSignedLedger(raw: RawEntry[]): LedgerEntry[] {
  const out: LedgerEntry[] = [];
  let prevHash = GENESIS_PREV;
  raw.forEach((e, index) => {
    const dataHash = sha3Hex(dataPayload(index, e));
    const hash = sha3Hex(chainPayload(dataHash, prevHash));
    const signature = dsaSign(hash);
    out.push({
      index,
      ts: e.ts,
      actor: e.actor,
      action: e.action,
      dataHash,
      prevHash,
      hash,
      signature,
      algo: "ML-DSA-65",
    });
    prevHash = hash;
  });
  return out;
}

export function appendEntry(chain: LedgerEntry[], e: RawEntry): LedgerEntry[] {
  const index = chain.length;
  const prevHash = chain.length ? chain[chain.length - 1].hash : GENESIS_PREV;
  const dataHash = sha3Hex(dataPayload(index, e));
  const hash = sha3Hex(chainPayload(dataHash, prevHash));
  const signature = dsaSign(hash);
  return [
    ...chain,
    { index, ts: e.ts, actor: e.actor, action: e.action, dataHash, prevHash, hash, signature, algo: "ML-DSA-65" },
  ];
}

export interface EntryVerdict {
  index: number;
  linkOk: boolean;
  dataOk: boolean;
  hashOk: boolean;
  signatureOk: boolean;
  ok: boolean;
}

export interface ChainVerdict {
  valid: boolean;
  firstBrokenIndex: number | null;
  entries: EntryVerdict[];
}

export function verifyChain(chain: LedgerEntry[]): ChainVerdict {
  const entries: EntryVerdict[] = [];
  let firstBrokenIndex: number | null = null;
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i];
    const expectedPrev = i === 0 ? GENESIS_PREV : chain[i - 1].hash;
    const linkOk = e.prevHash === expectedPrev;
    const recomputedData = sha3Hex(dataPayload(e.index, e));
    const dataOk = recomputedData === e.dataHash;
    const recomputedHash = sha3Hex(chainPayload(e.dataHash, e.prevHash));
    const hashOk = recomputedHash === e.hash;
    const signatureOk = dsaVerify(e.hash, e.signature);
    const ok = linkOk && dataOk && hashOk && signatureOk;
    if (!ok && firstBrokenIndex === null) firstBrokenIndex = i;
    entries.push({ index: e.index, linkOk, dataOk, hashOk, signatureOk, ok });
  }
  return { valid: firstBrokenIndex === null, firstBrokenIndex, entries };
}

/**
 * Simulate an insider editing a historical record. We recompute the
 * entry's own hashes so it looks internally clean — but the attacker
 * cannot re-sign (no secret key) and cannot rewrite the next block's
 * prevHash, so verification still catches it.
 */
export function tamperEntry(
  chain: LedgerEntry[],
  index: number,
  newAction: string,
): LedgerEntry[] {
  return chain.map((e) => {
    if (e.index !== index) return e;
    const dataHash = sha3Hex(dataPayload(e.index, { ts: e.ts, actor: e.actor, action: newAction }));
    const hash = sha3Hex(chainPayload(dataHash, e.prevHash));
    return { ...e, action: newAction, dataHash, hash, tampered: true };
  });
}
