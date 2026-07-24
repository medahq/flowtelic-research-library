import pLimit from "p-limit";

interface Policy {
  maxConcurrent: number;
  minimumDelayMs: number;
}

export class HostRateLimiter {
  private limits = new Map<string, ReturnType<typeof pLimit>>();
  private lastRun = new Map<string, number>();

  constructor(private readonly policies: Record<string, Policy>) {}

  async schedule<T>(hostKey: string, task: () => Promise<T>): Promise<T> {
    const policy = this.policies[hostKey] ?? { maxConcurrent: 1, minimumDelayMs: 500 };
    let limiter = this.limits.get(hostKey);
    if (!limiter) {
      limiter = pLimit(policy.maxConcurrent);
      this.limits.set(hostKey, limiter);
    }
    return limiter(async () => {
      const now = Date.now();
      const prev = this.lastRun.get(hostKey) ?? 0;
      const wait = Math.max(0, policy.minimumDelayMs - (now - prev));
      if (wait > 0) {
        await sleep(wait);
      }
      this.lastRun.set(hostKey, Date.now());
      return task();
    });
  }
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
