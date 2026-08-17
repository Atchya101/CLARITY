/**
 * Rate Limiter
 *
 * Simple sliding-window rate limiter using an in-memory Map.
 * Compatible with Vercel serverless functions.
 *
 * Limitations:
 * - In-memory storage means limits reset on cold starts
 * - Each serverless instance has its own counter
 * - For production, consider replacing with Upstash Redis or Vercel KV
 *
 * This implementation is designed to be easily replaceable with a
 * production-grade provider.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries periodically
const CLEANUP_INTERVAL = 60 * 1000; // 1 minute
let lastCleanup = Date.now();

function cleanupExpiredEntries(): void {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;

  lastCleanup = now;
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}

export interface RateLimitConfig {
  /** Maximum number of requests allowed in the window */
  maxRequests: number;
  /** Window duration in seconds */
  windowSeconds: number;
}

export interface RateLimitResult {
  /** Whether the request is allowed */
  allowed: boolean;
  /** Number of remaining requests in the current window */
  remaining: number;
  /** Timestamp (ms) when the rate limit resets */
  resetAt: number;
}

/**
 * Check rate limit for a given identifier.
 *
 * @param identifier - Unique identifier (e.g., user ID or IP address)
 * @param config - Rate limit configuration
 * @returns RateLimitResult indicating whether the request is allowed
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  cleanupExpiredEntries();

  const now = Date.now();
  const key = identifier;
  const entry = store.get(key);

  // No existing entry or expired window
  if (!entry || now > entry.resetAt) {
    const resetAt = now + config.windowSeconds * 1000;
    store.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt,
    };
  }

  // Within window
  if (entry.count < config.maxRequests) {
    entry.count += 1;
    return {
      allowed: true,
      remaining: config.maxRequests - entry.count,
      resetAt: entry.resetAt,
    };
  }

  // Rate limited
  return {
    allowed: false,
    remaining: 0,
    resetAt: entry.resetAt,
  };
}

/**
 * Create rate limit headers for the response.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
    ...(result.allowed ? {} : { 'Retry-After': String(Math.ceil((result.resetAt - Date.now()) / 1000)) }),
  };
}

// Default configurations for different API routes
export const RATE_LIMITS = {
  extract: { maxRequests: 10, windowSeconds: 60 } as RateLimitConfig,
  explain: { maxRequests: 20, windowSeconds: 60 } as RateLimitConfig,
  dietPlan: { maxRequests: 10, windowSeconds: 60 } as RateLimitConfig,
};
