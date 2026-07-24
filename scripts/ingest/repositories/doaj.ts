import type { HttpClient } from "../http-client.js";
import type { CandidateResource, Subject } from "../types.js";

interface DoajArticle {
  id: string;
  bibjson: {
    title: string;
    author?: Array<{ name: string }>;
    abstract?: string;
    year?: number;
    journal?: { title?: string };
    identifier?: Array<{ type: string; id: string }>;
    link?: Array<{ type: string; url: string }>;
    license?: Array<{ type?: string; url?: string; title?: string }>;
  };
}

interface DoajResponse {
  results: DoajArticle[];
}

export async function fetchDoajCandidates(
  http: HttpClient,
  subject: Subject,
  terms: string[],
  limit: number,
): Promise<CandidateResource[]> {
  const query = encodeURIComponent(`(${terms.join(" OR ")})`);
  const url = `https://doaj.org/api/search/articles/${query}?pageSize=${Math.min(100, limit * 2)}`;
  const data = await http.getJson<DoajResponse>("doaj", url);
  const resources: CandidateResource[] = [];
  for (const article of data.results ?? []) {
    const pdf = article.bibjson.link?.find((link) => link.type === "fulltext" && link.url.toLowerCase().endsWith(".pdf"))?.url;
    const license = article.bibjson.license?.[0];
    if (!pdf || !license?.title) continue;
    const doi = article.bibjson.identifier?.find((item) => item.type.toLowerCase() === "doi")?.id ?? null;
    resources.push({
      id: `doaj-${article.id.toLowerCase()}`,
      title: article.bibjson.title,
      authors: (article.bibjson.author ?? []).map((author) => ({ name: author.name })),
      abstract: article.bibjson.abstract ?? null,
      year: article.bibjson.year ?? new Date().getUTCFullYear(),
      doi,
      repository: "doaj",
      repositoryId: article.id,
      landingPageUrl: pdf,
      pdfUrl: pdf,
      originalPdfUrl: pdf,
      licenseRaw: license.title,
      licenseUrl: license.url ?? null,
      subject,
      topics: terms.slice(0, 4),
      keywords: terms,
      journal: article.bibjson.journal?.title ?? null,
      language: "en",
      identifiers: { doi },
    });
    if (resources.length >= limit) break;
  }
  return resources;
}
