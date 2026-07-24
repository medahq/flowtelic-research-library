import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pLimit from "p-limit";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIELDS = ["license_url", "repository", "homepage", "pdf_url", "mirror_url"] as const;

interface Resource {
  id: string;
  [key: string]: unknown;
}

const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function checkUrl(url: string): Promise<{ ok: boolean; status: number | null; rateLimited: boolean }> {
  let attempt = 0;
  while (attempt <= 4) {
    try {
      const response = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(20_000) });
      if (response.ok) {
        return { ok: true, status: response.status, rateLimited: false };
      }
      if (response.status === 429) {
        const retryAfter = response.headers.get("retry-after");
        const waitMs = retryAfter && Number.isFinite(Number(retryAfter)) ? Number(retryAfter) * 1000 : 1000 * 2 ** attempt;
        await sleep(Math.min(30_000, waitMs));
        attempt += 1;
        continue;
      }
      if (RETRYABLE_STATUSES.has(response.status)) {
        await sleep(Math.min(30_000, 1000 * 2 ** attempt));
        attempt += 1;
        continue;
      }
      return { ok: false, status: response.status, rateLimited: false };
    } catch {
      await sleep(Math.min(30_000, 1000 * 2 ** attempt));
      attempt += 1;
    }
  }
  return { ok: false, status: 429, rateLimited: true };
}

async function listCatalogueFiles(): Promise<string[]> {
  const dir = path.join(rootDir, "catalogue");
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries.filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map((entry) => path.join(dir, entry.name));
}

async function main(): Promise<void> {
  const files = await listCatalogueFiles();
  const checks: Array<{ resourceId: string; field: string; url: string }> = [];
  for (const file of files) {
    const data = JSON.parse(await fs.readFile(file, "utf8")) as Resource[];
    for (const resource of data) {
      for (const field of FIELDS) {
        const value = resource[field];
        if (typeof value === "string" && value.startsWith("http")) {
          checks.push({ resourceId: resource.id, field, url: value });
        }
      }
    }
  }

  const limit = pLimit(2);
  const failures: Array<{ resourceId: string; field: string; url: string; status: number | null; error?: string }> = [];
  let rateLimitedWarnings = 0;
  await Promise.all(
    checks.map((check) =>
      limit(async () => {
        try {
          const response = await checkUrl(check.url);
          if (response.rateLimited) {
            rateLimitedWarnings += 1;
            return;
          }
          if (!response.ok) {
            failures.push({ ...check, status: response.status });
          }
        } catch (error) {
          failures.push({
            ...check,
            status: null,
            error: error instanceof Error ? error.message : "Unknown network error",
          });
        }
      }),
    ),
  );

  console.log(`Checked ${checks.length} links. Failures: ${failures.length}. Rate-limited warnings: ${rateLimitedWarnings}`);
  if (failures.length > 0) {
    for (const failure of failures.slice(0, 200)) {
      console.error(`${failure.resourceId} ${failure.field} ${failure.url} -> ${failure.status ?? failure.error}`);
    }
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
