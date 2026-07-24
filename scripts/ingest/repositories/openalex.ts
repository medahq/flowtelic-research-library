import { normaliseDoi, slugify } from "../normalise.js";
import type { HttpClient } from "../http-client.js";
import type { CandidateResource, Subject } from "../types.js";

interface OpenAlexWork {
  id: string;
  doi: string | null;
  title: string;
  publication_year: number;
  publication_date: string | null;
  abstract_inverted_index?: Record<string, number[]>;
  primary_location?: {
    source?: { display_name?: string | null };
    pdf_url?: string | null;
    landing_page_url?: string | null;
    license?: string | null;
    is_oa?: boolean;
  } | null;
  best_oa_location?: {
    source?: { display_name?: string | null };
    pdf_url?: string | null;
    landing_page_url?: string | null;
    license?: string | null;
    is_oa?: boolean;
  } | null;
  locations?: Array<{
    source?: { host_organization_name?: string | null };
    pdf_url?: string | null;
    landing_page_url?: string | null;
    license?: string | null;
    is_oa?: boolean;
  }>;
  authorships: Array<{
    author: { display_name: string };
  }>;
  language?: string | null;
}

interface OpenAlexResponse {
  results: OpenAlexWork[];
  meta: {
    next_cursor: string | null;
  };
}

function abstractFromIndex(index: Record<string, number[]> | undefined): string | null {
  if (!index) return null;
  const items: Array<[string, number]> = [];
  for (const [token, positions] of Object.entries(index)) {
    for (const pos of positions) items.push([token, pos]);
  }
  items.sort((a, b) => a[1] - b[1]);
  if (!items.length) return null;
  return items.map(([token]) => token).join(" ");
}

export async function fetchOpenAlexCandidates(
  http: HttpClient,
  apiKey: string | undefined,
  subject: Subject,
  terms: string[],
  limit: number,
): Promise<CandidateResource[]> {
  if (!apiKey) return [];
  const results: CandidateResource[] = [];
  let cursor = "*";
  while (results.length < limit) {
    const filter = encodeURIComponent("is_oa:true,has_abstract:true,type:article|preprint|review");
    const search = encodeURIComponent(terms.join(" OR "));
    const url = `https://api.openalex.org/works?search=${search}&filter=${filter}&per-page=50&cursor=${encodeURIComponent(cursor)}&api_key=${encodeURIComponent(apiKey)}`;
    const data = await http.getJson<OpenAlexResponse>("openalex", url);
    for (const work of data.results) {
      const location = work.best_oa_location ?? work.primary_location ?? work.locations?.find((item) => item.is_oa);
      const pdf = location?.pdf_url ?? null;
      const landing = location?.landing_page_url ?? work.id;
      const license = location?.license ?? "";
      if (!location?.is_oa || !pdf || !license || !landing) continue;
      const id = `openalex-${slugify(work.id.replace("https://openalex.org/", ""))}`;
      results.push({
        id,
        title: work.title,
        authors: work.authorships.map((author) => ({ name: author.author.display_name })),
        abstract: abstractFromIndex(work.abstract_inverted_index),
        year: work.publication_year,
        publishedAt: work.publication_date,
        doi: normaliseDoi(work.doi),
        repository: "openalex",
        repositoryId: work.id.replace("https://openalex.org/", ""),
        landingPageUrl: landing,
        pdfUrl: pdf,
        originalPdfUrl: pdf,
        licenseRaw: license,
        licenseUrl: null,
        subject,
        topics: terms.slice(0, 4),
        keywords: terms,
        publisher:
          (location?.source as { display_name?: string } | undefined)?.display_name ??
          (location?.source as { host_organization_name?: string } | undefined)?.host_organization_name ??
          null,
        language: work.language ?? "en",
        identifiers: {
          doi: normaliseDoi(work.doi),
          openalex: work.id.replace("https://openalex.org/", ""),
        },
      });
      if (results.length >= limit) break;
    }
    if (!data.meta.next_cursor) break;
    cursor = data.meta.next_cursor;
  }
  return results;
}
