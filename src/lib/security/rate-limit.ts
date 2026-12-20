// ============================================================
// Rate Limiter — In-memory sliding window
// For public form submission spam protection
// ============================================================

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Check and consume a rate limit token.
 * @param key  Identifier (e.g. IP, phone number)
 * @param limit Max requests per window
 * @param windowMs  Window duration in milliseconds
 * @returns { allowed: boolean, remaining: number, resetAt: number }
 */
export function rateLimit(
  key: string,
  limit: number = 5,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    // First request or window expired
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: limit - entry.count, resetAt: entry.resetAt };
}

/**
 * Check for duplicate submission: same phone + companyName within time window.
 */
const recentSubmissions = new Map<string, number>();

setInterval(() => {
  const now = Date.now();
  for (const [key, timestamp] of recentSubmissions) {
    if (now - timestamp > 5 * 60 * 1000) {
      recentSubmissions.delete(key);
    }
  }
}, 60 * 1000);

export function isDuplicateSubmission(phone: string, companyName: string): boolean {
  const key = `${phone.trim().toLowerCase()}-${companyName.trim().toLowerCase()}`;
  const existing = recentSubmissions.get(key);

  if (existing && Date.now() - existing < 5 * 60 * 1000) {
    return true;
  }

  recentSubmissions.set(key, Date.now());
  return false;
}
