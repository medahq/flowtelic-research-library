import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { HostRateLimiter } from "./rate-limiter.js";
import { getRetryAfterMs, isRetryableHttpStatus, withRetry } from "./retry.js";

interface HttpClientOptions {
  userAgent: string;
  cacheDir: string;
  cacheTtlMs: number;
  limiter: HostRateLimiter;
  onRetry?: () => void;
  onRateLimit?: () => void;
  refresh?: boolean;
}

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly response: Response,
  ) {
    super(message);
  }
}

export class HttpClient {
  constructor(private readonly options: HttpClientOptions) {}

  async getJson<T>(repoKey: string, url: string, init?: RequestInit): Promise<T> {
    const response = await this.request(repoKey, url, { ...init, method: "GET" });
    return (await response.json()) as T;
  }

  async getText(repoKey: string, url: string, init?: RequestInit): Promise<string> {
    const response = await this.request(repoKey, url, { ...init, method: "GET" });
    return response.text();
  }

  async request(repoKey: string, url: string, init: RequestInit): Promise<Response> {
    const cacheKey = this.cacheKey(url, init);
    const cached = await this.readCache(cacheKey);
    if (cached && !this.options.refresh) {
      return new Response(new Uint8Array(cached.body), { status: cached.status, headers: cached.headers });
    }
    const execute = () =>
      this.options.limiter.schedule(repoKey, async () => {
        const headers = new Headers(init.headers ?? {});
        headers.set("user-agent", this.options.userAgent);
        headers.set("accept", headers.get("accept") ?? "*/*");
        const response = await fetch(url, {
          ...init,
          headers,
          redirect: "follow",
          signal: AbortSignal.timeout(30_000),
        });
        if (response.status === 429) {
          this.options.onRateLimit?.();
        }
        if (!response.ok && isRetryableHttpStatus(response.status)) {
          const retryAfterMs = getRetryAfterMs(response.headers);
          if (retryAfterMs && retryAfterMs > 0) {
            await new Promise((resolve) => setTimeout(resolve, retryAfterMs));
          }
          throw new HttpError(`HTTP ${response.status} for ${url}`, response.status, response);
        }
        if (!response.ok) {
          throw new HttpError(`HTTP ${response.status} for ${url}`, response.status, response);
        }
        return response;
      });

    const response = await withRetry(
      execute,
      (error) =>
        error instanceof HttpError
          ? isRetryableHttpStatus(error.status)
          : error instanceof TypeError,
      () => this.options.onRetry?.(),
    );

    const body = await response.arrayBuffer();
    const headers = Object.fromEntries(Array.from(response.headers.entries()));
    await this.writeCache(cacheKey, {
      body: Buffer.from(body).toString("base64"),
      headers,
      status: response.status,
      cachedAt: Date.now(),
    });
    return new Response(new Uint8Array(body), { status: response.status, headers });
  }

  private cacheKey(url: string, init: RequestInit): string {
    const hash = crypto.createHash("sha256");
    hash.update(url);
    hash.update("|");
    hash.update(init.method ?? "GET");
    return hash.digest("hex");
  }

  private async readCache(key: string): Promise<{ body: Buffer; headers: HeadersInit; status: number } | null> {
    try {
      const file = path.join(this.options.cacheDir, `${key}.json`);
      const raw = JSON.parse(await fs.readFile(file, "utf8")) as {
        body: string;
        headers: HeadersInit;
        status: number;
        cachedAt: number;
      };
      if (Date.now() - raw.cachedAt > this.options.cacheTtlMs) {
        return null;
      }
      return {
        body: Buffer.from(raw.body, "base64"),
        headers: raw.headers,
        status: raw.status,
      };
    } catch {
      return null;
    }
  }

  private async writeCache(
    key: string,
    value: { body: string; headers: HeadersInit; status: number; cachedAt: number },
  ): Promise<void> {
    await fs.mkdir(this.options.cacheDir, { recursive: true });
    const file = path.join(this.options.cacheDir, `${key}.json`);
    await fs.writeFile(file, JSON.stringify(value), "utf8");
  }
}
