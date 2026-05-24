// Rate limiting store: IP -> { count, resetTime }
const requestCounts = new Map<string, { count: number; resetTime: number }>();

const DEFAULT_LIMIT = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 hora

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfter?: number;
  message?: string;
}

/**
 * Check if an IP has exceeded rate limit
 * Returns remaining quota and whether request is allowed
 */
export function checkRateLimit(ip: string, limit = DEFAULT_LIMIT): RateLimitResult {
  const now = Date.now();
  const record = requestCounts.get(ip);

  // New IP or window expired
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return {
      success: true,
      remaining: limit - 1,
    };
  }

  // Check if limit exceeded
  if (record.count >= limit) {
    const retryAfterSeconds = Math.ceil((record.resetTime - now) / 1000);
    return {
      success: false,
      remaining: 0,
      retryAfter: retryAfterSeconds,
      message: `Rate limit exceeded. Maximum ${limit} requests per hour. Try again in ${retryAfterSeconds} seconds.`,
    };
  }

  // Increment and allow
  record.count++;
  return {
    success: true,
    remaining: limit - record.count,
  };
}

/**
 * Get current rate limit status for debugging (optional)
 */
export function getRateLimitStatus(ip: string) {
  return requestCounts.get(ip);
}

/**
 * Clear rate limit for an IP (admin utility)
 */
export function clearRateLimit(ip: string) {
  requestCounts.delete(ip);
}

/**
 * Clear all rate limits (admin utility)
 */
export function clearAllRateLimits() {
  requestCounts.clear();
}
