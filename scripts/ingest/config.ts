import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import { z } from "zod";
import type { RepositoryId } from "./types.js";

loadEnv();

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const repositoryPolicies: Record<
  RepositoryId | "pdfVerification",
  { maxConcurrent: number; minimumDelayMs: number; maxConcurrentPerHost?: number }
> = {
  openalex: { maxConcurrent: 2, minimumDelayMs: 150 },
  arxiv: { maxConcurrent: 1, minimumDelayMs: 3000 },
  "europe-pmc": { maxConcurrent: 2, minimumDelayMs: 350 },
  pmc: { maxConcurrent: 1, minimumDelayMs: 400 },
  doaj: { maxConcurrent: 1, minimumDelayMs: 1000 },
  pdfVerification: { maxConcurrent: 1, maxConcurrentPerHost: 1, minimumDelayMs: 750 },
};

const envSchema = z.object({
  OPENALEX_API_KEY: z.string().optional(),
  CONTACT_EMAIL: z.string().email().optional(),
  USER_AGENT: z.string().min(1).default("FlowtelicResearchLibrary/1.0"),
  CACHE_TTL_DAYS: z.coerce.number().int().positive().default(7),
});

export type AppConfig = z.infer<typeof envSchema> & {
  userAgent: string;
  cacheDir: string;
  checkpointDir: string;
  reportDir: string;
};

export function getConfig(): AppConfig {
  const parsed = envSchema.parse(process.env);
  const userAgent = parsed.CONTACT_EMAIL
    ? `${parsed.USER_AGENT} (${parsed.CONTACT_EMAIL})`
    : parsed.USER_AGENT;
  return {
    ...parsed,
    userAgent,
    cacheDir: path.join(rootDir, ".cache", "ingest"),
    checkpointDir: path.join(rootDir, ".checkpoints"),
    reportDir: path.join(rootDir, "reports"),
  };
}
