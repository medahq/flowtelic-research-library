import { normaliseArxivId, normaliseDoi } from "./normalise.js";
import type { CatalogueResource } from "./types.js";

function keyByTitleYear(resource: CatalogueResource): string {
  return `${resource.title.trim().toLowerCase()}::${resource.year}`;
}

export function deduplicate(resources: CatalogueResource[]): {
  resources: CatalogueResource[];
  duplicateIds: string[];
} {
  const byDoi = new Map<string, CatalogueResource>();
  const byPmc = new Map<string, CatalogueResource>();
  const byArxiv = new Map<string, CatalogueResource>();
  const byRepo = new Map<string, CatalogueResource>();
  const byTitleYear = new Map<string, CatalogueResource>();
  const deduped: CatalogueResource[] = [];
  const duplicates: string[] = [];

  for (const resource of resources) {
    const doi = normaliseDoi(resource.doi);
    const pmcid = resource.source_identifiers?.pmcid;
    const arxiv = normaliseArxivId(resource.source_identifiers?.arxiv);
    const repoKey = resource.repository_id ? `${resource.repository}|${resource.repository_id}` : null;
    const titleYear = keyByTitleYear(resource);
    const existing =
      (doi ? byDoi.get(doi) : undefined) ??
      (pmcid ? byPmc.get(pmcid) : undefined) ??
      (arxiv ? byArxiv.get(arxiv) : undefined) ??
      (repoKey ? byRepo.get(repoKey) : undefined) ??
      byTitleYear.get(titleYear);

    if (!existing) {
      deduped.push(resource);
      if (doi) byDoi.set(doi, resource);
      if (pmcid) byPmc.set(pmcid, resource);
      if (arxiv) byArxiv.set(arxiv, resource);
      if (repoKey) byRepo.set(repoKey, resource);
      byTitleYear.set(titleYear, resource);
      continue;
    }

    duplicates.push(resource.id);
    existing.alternatives = existing.alternatives ?? [];
    existing.alternatives.push({
      repository: resource.repository_id ?? "unknown",
      landingPageUrl: resource.homepage ?? "",
      pdfUrl: resource.pdf_url,
    });
    if (!existing.pdf_verified && resource.pdf_verified) {
      existing.pdf_verified = resource.pdf_verified;
      existing.pdf_url = resource.pdf_url;
      existing.homepage = resource.homepage;
    }
  }

  return { resources: deduped, duplicateIds: duplicates };
}
