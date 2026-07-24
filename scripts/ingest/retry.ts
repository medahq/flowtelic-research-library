import { sleep } from "./rate-limiter.js";

const RETRYABLE = new Set([408, 425, 429, 500, 502, 503, 504]);

function jitter(ms: number): number {
  return Math.floor(ms * (0.7 + Math.random() * 0.6));
}

export function getRetryAfterMs(headers: Headers): number | null {
  const value = headers.get("retry-after");
  if (!value) return null;
  const num = Number(value);
  if (Number.isFinite(num)) return num * 1000;
  const date = Date.parse(value);
  if (Number.isNaN(date)) return null;
  return Math.max(0, date - Date.now());
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  shouldRetry: (error: unknown) => boolean,
  onRetry?: (attempt: number, delayMs: number, error: unknown) => void,
): Promise<T> {
  let attempt = 0;
  // attempt #0 is the first request.
  while (attempt < 6) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= 5 || !shouldRetry(error)) {
        throw error;
      }
      const delay = Math.min(60_000, jitter(1_000 * 2 ** attempt));
      onRetry?.(attempt + 1, delay, error);
      await sleep(delay);
      attempt += 1;
    }
  }
  throw new Error("Unreachable retry loop");
}

export function isRetryableHttpStatus(code: number): boolean {
  return RETRYABLE.has(code);
}
