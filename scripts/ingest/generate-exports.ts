import fs from "node:fs/promises";
import path from "node:path";
import { stringify } from "csv-stringify/sync";
import { SUBJECTS, type CatalogueResource } from "./types.js";
import { rootDir } from "./config.js";

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await fs.readFile(file, "utf8")) as T;
}

async function collectResources(): Promise<CatalogueResource[]> {
  const all: CatalogueResource[] = [];
  for (const subject of SUBJECTS) {
    const file = path.join(rootDir, "catalogue", `${subject}.json`);
    const resources = await readJson<CatalogueResource[]>(file);
    all.push(...resources);
  }
  return all;
}

async function collectCollections(): Promise<unknown[]> {
  const output: unknown[] = [];
  async function walk(dir: string): Promise<void> {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        output.push(await readJson<unknown>(full));
      }
    }
  }
  await walk(path.join(rootDir, "collections"));
  return output;
}

export function toCsv(resources: CatalogueResource[]): string {
  return stringify(
    resources.map((resource) => ({
      id: resource.id,
      subject: resource.category,
      type: resource.type,
      title: resource.title,
      authors: resource.authors.join("; "),
      year: resource.year,
      doi: resource.doi ?? "",
      repository: resource.repository ?? "",
      repository_id: resource.repository_id ?? "",
      licence: resource.license,
      licence_url: resource.license_url ?? "",
      landing_page_url: resource.homepage ?? "",
      direct_pdf_url: resource.pdf_url ?? "",
      pdf_verified: resource.pdf_verified ?? false,
      redistributable: resource.redistributable,
      commercial_reuse_allowed: !resource.license.includes("NC"),
      derivatives_allowed: !resource.license.includes("ND"),
      topics: resource.topics.join("; "),
      last_verified_at: resource.last_verified,
    })),
    { header: true },
  );
}

export async function generateExports(): Promise<void> {
  const resources = await collectResources();
  const collections = await collectCollections();
  const downloadsDir = path.join(rootDir, "downloads");
  await fs.mkdir(downloadsDir, { recursive: true });

  await fs.writeFile(path.join(downloadsDir, "resources.json"), `${JSON.stringify(resources, null, 2)}\n`, "utf8");
  await fs.writeFile(path.join(downloadsDir, "resources.csv"), toCsv(resources), "utf8");
  await fs.writeFile(path.join(downloadsDir, "collections.json"), `${JSON.stringify(collections, null, 2)}\n`, "utf8");

  const countsBySubject: Record<string, number> = {};
  for (const subject of SUBJECTS) {
    countsBySubject[subject] = resources.filter((resource) => resource.category === subject).length;
  }
  const countsByRepository: Record<string, number> = {};
  const countsByLicense: Record<string, number> = {};
  for (const resource of resources) {
    const repo = resource.repository_id?.split(":")[0] ?? resource.repository ?? "unknown";
    countsByRepository[repo] = (countsByRepository[repo] ?? 0) + 1;
    countsByLicense[resource.license] = (countsByLicense[resource.license] ?? 0) + 1;
  }
  const manifest = {
    generatedAt: new Date().toISOString(),
    resourceCount: resources.length,
    collectionCount: collections.length,
    countsBySubject,
    countsByRepository,
    countsByLicense,
    verifiedPdfCount: resources.filter((resource) => resource.pdf_verified).length,
    schemaVersion: "1.0.0",
  };
  await fs.writeFile(path.join(downloadsDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  generateExports().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
