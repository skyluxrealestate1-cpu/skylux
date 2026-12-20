// ============================================================
// Crypto-safe Request ID Generator
// Format: ST-YYYY-XXXX (4 random digits via crypto)
// ============================================================
import { randomInt } from "crypto";

export function generateRequestId(prefix: string = "ST"): string {
  const year = new Date().getFullYear();
  const rand = randomInt(1000, 10000); // 1000–9999 inclusive
  return `${prefix}-${year}-${rand}`;
}
