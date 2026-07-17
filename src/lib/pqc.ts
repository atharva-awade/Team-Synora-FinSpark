import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { sha3_256 } from "@noble/hashes/sha3.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";

/* ============================================================
   Real post-quantum cryptography (runs in-browser).
   - ML-DSA-65  (NIST FIPS 204) — digital signatures on the
     audit ledger, so entries are tamper-evident & quantum-safe.
   - ML-KEM-768 (NIST FIPS 203) — key encapsulation protecting
     vaulted privileged credentials against
     "harvest-now-decrypt-later" attacks.
   Nothing here is simulated — these are the standardised
   lattice algorithms, executed live.
   ============================================================ */

let dsaKeys: { publicKey: Uint8Array; secretKey: Uint8Array } | null = null;
let kemKeys: { publicKey: Uint8Array; secretKey: Uint8Array } | null = null;

export function getDsaKeys() {
  if (!dsaKeys) dsaKeys = ml_dsa65.keygen();
  return dsaKeys;
}
export function getKemKeys() {
  if (!kemKeys) kemKeys = ml_kem768.keygen();
  return kemKeys;
}

export function sha3Hex(input: string | Uint8Array): string {
  const bytes = typeof input === "string" ? utf8ToBytes(input) : input;
  return bytesToHex(sha3_256(bytes));
}

/** Sign a message with ML-DSA-65; returns hex signature. */
export function dsaSign(message: string): string {
  const { secretKey } = getDsaKeys();
  const sig = ml_dsa65.sign(utf8ToBytes(message), secretKey);
  return bytesToHex(sig);
}

/** Verify an ML-DSA-65 hex signature against a message. */
export function dsaVerify(message: string, sigHex: string): boolean {
  try {
    const { publicKey } = getDsaKeys();
    const sig = hexToBytes(sigHex);
    return ml_dsa65.verify(sig, utf8ToBytes(message), publicKey);
  } catch {
    return false;
  }
}

/** Encapsulate a fresh shared secret to the vault's ML-KEM public key. */
export function kemWrap(): { ciphertext: string; sharedSecret: string } {
  const { publicKey } = getKemKeys();
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
  return {
    ciphertext: bytesToHex(cipherText),
    sharedSecret: bytesToHex(sharedSecret),
  };
}

export interface PqcParams {
  sigAlgo: string;
  kemAlgo: string;
  dsaPublicKeyBytes: number;
  dsaSignatureBytes: number;
  kemPublicKeyBytes: number;
  kemCiphertextBytes: number;
  securityCategory: string;
}

export function pqcParams(): PqcParams {
  const dsa = getDsaKeys();
  const kem = getKemKeys();
  const sampleSig = ml_dsa65.sign(utf8ToBytes("probe"), dsa.secretKey);
  const sampleCt = ml_kem768.encapsulate(kem.publicKey).cipherText;
  return {
    sigAlgo: "ML-DSA-65 (FIPS 204)",
    kemAlgo: "ML-KEM-768 (FIPS 203)",
    dsaPublicKeyBytes: dsa.publicKey.length,
    dsaSignatureBytes: sampleSig.length,
    kemPublicKeyBytes: kem.publicKey.length,
    kemCiphertextBytes: sampleCt.length,
    securityCategory: "NIST Level 3 (≈ AES-192)",
  };
}

/* local hexToBytes (avoid extra import surface) */
function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 ? "0" + hex : hex;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function truncateHex(hex: string, head = 16, tail = 8): string {
  if (hex.length <= head + tail + 3) return hex;
  return `${hex.slice(0, head)}…${hex.slice(-tail)}`;
}
