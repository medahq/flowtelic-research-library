import fs from "node:fs/promises";
import path from "node:path";
import { getConfig, repositoryPolicies, rootDir } from "./config.js";
import { Logger } from "./logger.js";
import { HostRateLimiter } from "./rate-limiter.js";
import { HttpClient } from "./http-client.js";
import { SUBJECT_QUERIES } from "./queries/index.js";
import { fetchOpenAlexCandidates } from "./repositories/openalex.js";
import { fetchArxivCandidates } from "./repositories/arxiv.js";
import { fetchEuropePmcCandidates } from "./repositories/europe-pmc.js";
import { enrichFromPmcOa } from "./repositories/pmc.js";
import { fetchDoajCandidates } from "./repositories/doaj.js";
import { scoreCandidate } from "./classify.js";
import { verifyPdfUrl } from "./verify-pdf.js";
import { toCatalogueResource } from "./validate-resource.js";
import { deduplicate } from "./deduplicate.js";
import { generateCollections } from "./generate-collections.js";
import { generateExports } from "./generate-exports.js";
import { saveCheckpoint, loadCheckpoint } from "./checkpoint.js";
import { SUBJECTS, type CatalogueResource, type IngestOptions, type RejectedCandidate, type Subject } from "./types.js";

function parseArgs(argv: string[]): IngestOptions {
  const args = new Set(argv.slice(2));
  const getValue = (flag: string): string | undefined => {
    const index = argv.indexOf(flag);
    if (index === -1) return undefined;
    return argv[index + 1];
  };
  const subject = getValue("--subject");
  const repository = getValue("--repository");
  const limit = getValue("--limit");
  return {
    dryRun: args.has("--dry-run"),
    subject: subject && SUBJECTS.includes(subject as Subject) ? (subject as Subject) : undefined,
    limit: limit ? Number(limit) : undefined,
    repository: repository as IngestOptions["repository"],
    resume: args.has("--resume"),
    refresh: args.has("--refresh"),
    verifyExisting: args.has("--verify-existing"),
  };
}

async function ensureDirs(): Promise<void> {
  const dirs = [".cache/ingest", ".checkpoints", "reports", "downloads", "collections"];
  await Promise.all(dirs.map((dir) => fs.mkdir(path.join(rootDir, dir), { recursive: true })));
}

async function readCatalogue(subject: Subject): Promise<CatalogueResource[]> {
  const file = path.join(rootDir, "catalogue", `${subject}.json`);
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as CatalogueResource[];
  } catch {
    return [];
  }
}

async function writeCatalogue(subject: Subject, resources: CatalogueResource[]): Promise<void> {
  const file = path.join(rootDir, "catalogue", `${subject}.json`);
  await fs.writeFile(file, `${JSON.stringify(resources, null, 2)}\n`, "utf8");
}

async function main(): Promise<void> {
  const logger = new Logger();
  const options = parseArgs(process.argv);
  const config = getConfig();
  await ensureDirs();
  const limiter = new HostRateLimiter({
    openalex: repositoryPolicies.openalex,
    arxiv: repositoryPolicies.arxiv,
    "europe-pmc": repositoryPolicies["europe-pmc"],
    pmc: repositoryPolicies.pmc,
    doaj: repositoryPolicies.doaj,
    "pdf:default": { maxConcurrent: 1, minimumDelayMs: repositoryPolicies.pdfVerification.minimumDelayMs },
  });

  let retryCount = 0;
  let rateLimitCount = 0;
  const http = new HttpClient({
    userAgent: config.userAgent,
    cacheDir: config.cacheDir,
    cacheTtlMs: config.CACHE_TTL_DAYS * 24 * 60 * 60 * 1000,
    limiter,
    refresh: options.refresh,
    onRetry: () => {
      retryCount += 1;
    },
    onRateLimit: () => {
      rateLimitCount += 1;
    },
  });

  const activeSubjects = options.subject ? [options.subject] : SUBJECTS;
  const allAccepted: CatalogueResource[] = [];
  const rejections: RejectedCandidate[] = [];
  const start = new Date();
  const checkpoint = options.resume ? await loadCheckpoint(config.checkpointDir) : null;
  const globallyUsedIds = new Set<string>();

  for (const subject of SUBJECTS) {
    const existing = await readCatalogue(subject);
    for (const resource of existing) {
      globallyUsedIds.add(resource.id);
    }
  }
  const safeFetch = async <T>(fn: () => Promise<T>, repository: string, subject: Subject): Promise<T | null> => {
    try {
      return await fn();
    } catch (error) {
      rejections.push({
        repository: (repository as IngestOptions["repository"]) ?? "openalex",
        repositoryId: "request",
        title: `${repository} request failed`,
        reasonCode: "API_ERROR",
        reason: error instanceof Error ? error.message : "Unknown API error",
        subject,
      });
      logger.warn(`${repository} fetch failed for ${subject}`, error);
      return null;
    }
  };

  for (const subject of activeSubjects) {
    const query = SUBJECT_QUERIES[subject];
    const existing = await readCatalogue(subject);
    const candidates = [];
    const target = options.limit ?? query.targetResourceCount;
    const missing = Math.max(0, target - existing.length);
    if (missing === 0 && !options.verifyExisting) {
      allAccepted.push(...existing);
      continue;
    }

    if (!options.repository || options.repository === "openalex") {
      const items = await safeFetch(
        () => fetchOpenAlexCandidates(http, config.OPENALEX_API_KEY, subject, [...query.coreTerms, ...query.relatedTerms], missing * 2),
        "openalex",
        subject,
      );
      if (items) candidates.push(...items);
    }
    if (!options.repository || options.repository === "arxiv") {
      const items = await safeFetch(
        () => fetchArxivCandidates(http, subject, [...query.coreTerms, ...query.relatedTerms], missing * 2),
        "arxiv",
        subject,
      );
      if (items) candidates.push(...items);
    }
    if (!options.repository || options.repository === "europe-pmc") {
      const items = await safeFetch(
        () => fetchEuropePmcCandidates(http, subject, [...query.coreTerms, ...query.relatedTerms], missing * 2),
        "europe-pmc",
        subject,
      );
      if (items) candidates.push(...items);
    }
    if (options.repository === "doaj") {
      const items = await safeFetch(
        () => fetchDoajCandidates(http, subject, [...query.coreTerms, ...query.relatedTerms], missing * 2),
        "doaj",
        subject,
      );
      if (items) candidates.push(...items);
    }

    const subjectExistingIds = new Set(existing.map((resource) => resource.id));
    const acceptedForSubject = new Map(existing.map((resource) => [resource.id, resource]));
    for (const candidate of candidates) {
      if (acceptedForSubject.size >= target) break;
      const enriched = candidate.identifiers?.pmcid ? await enrichFromPmcOa(http, candidate) : candidate;
      if (!enriched.pdfUrl) {
        rejections.push({
          repository: enriched.repository,
          repositoryId: enriched.repositoryId,
          title: enriched.title,
          reasonCode: "NO_PDF_URL",
          reason: "No direct PDF URL in metadata",
          subject,
        });
        continue;
      }
      const relevance = scoreCandidate(enriched);
      const verification = await verifyPdfUrl(limiter, enriched.pdfUrl, config.userAgent);
      const mapped = toCatalogueResource(enriched, relevance, verification);
      if (!mapped.resource) {
        rejections.push(mapped.rejection!);
        continue;
      }
      if (globallyUsedIds.has(mapped.resource.id) && !subjectExistingIds.has(mapped.resource.id)) {
        rejections.push({
          repository: enriched.repository,
          repositoryId: enriched.repositoryId,
          title: enriched.title,
          reasonCode: "DUPLICATE",
          reason: "Resource ID already exists in another catalogue",
          subject,
        });
        continue;
      }
      globallyUsedIds.add(mapped.resource.id);
      acceptedForSubject.set(mapped.resource.id, mapped.resource);
      if (acceptedForSubject.size % 10 === 0) {
        await saveCheckpoint(config.checkpointDir, {
          subject,
          repository: options.repository ?? "all",
          cursor: checkpoint?.cursor ?? null,
          acceptedIds: Array.from(acceptedForSubject.keys()),
          rejectedIds: rejections.map((entry) => entry.repositoryId),
          remainingTarget: Math.max(0, target - acceptedForSubject.size),
          timestamp: new Date().toISOString(),
          importerVersion: "1.0.0",
        });
      }
    }

    const deduped = deduplicate(Array.from(acceptedForSubject.values()));
    const output = deduped.resources.slice(0, target);
    if (!options.dryRun) {
      await writeCatalogue(subject, output);
    }
    allAccepted.push(...output);
  }

  const dedupedAll = deduplicate(allAccepted).resources;
  if (!options.dryRun) {
    await generateCollections(rootDir, dedupedAll);
    await generateExports();
  }

  const countsBySubject: Record<string, number> = {};
  for (const subject of SUBJECTS) {
    countsBySubject[subject] = dedupedAll.filter((item) => item.category === subject).length;
  }
  const countsByLicense: Record<string, number> = {};
  const countsBySource: Record<string, number> = {};
  for (const item of dedupedAll) {
    countsByLicense[item.license] = (countsByLicense[item.license] ?? 0) + 1;
    const source = item.repository_id?.split(":")[0] ?? "unknown";
    countsBySource[source] = (countsBySource[source] ?? 0) + 1;
  }
  const report = {
    startedAt: start.toISOString(),
    finishedAt: new Date().toISOString(),
    options,
    retries: retryCount,
    rateLimitResponses: rateLimitCount,
    candidatesAccepted: dedupedAll.length,
    candidatesRejected: rejections.length,
    pdfsVerified: dedupedAll.filter((resource) => resource.pdf_verified).length,
    countsBySubject,
    countsByLicense,
    countsBySource,
    openAlexKeyConfigured: Boolean(config.OPENALEX_API_KEY),
  };

  await fs.writeFile(path.join(rootDir, "reports", "latest-ingestion.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
  await fs.writeFile(path.join(rootDir, "reports", "rejected-resources.json"), `${JSON.stringify(rejections, null, 2)}\n`, "utf8");
  logger.info(`Ingestion complete. Accepted=${dedupedAll.length}, rejected=${rejections.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
