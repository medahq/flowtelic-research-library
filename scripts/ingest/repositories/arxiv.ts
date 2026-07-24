import { XMLParser } from "fast-xml-parser";
import { normaliseArxivId } from "../normalise.js";
import type { HttpClient } from "../http-client.js";
import type { CandidateResource, Subject } from "../types.js";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });

interface ArxivEntry {
  id: string;
  title: string;
  summary: string;
  published: string;
  author: Array<{ name: string }> | { name: string };
  "arxiv:doi"?: string;
  "arxiv:license"?: string;
}

function listify<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export async function fetchArxivCandidates(
  http: HttpClient,
  subject: Subject,
  terms: string[],
  limit: number,
): Promise<CandidateResource[]> {
  const searchQuery = encodeURIComponent(terms.map((term) => `all:"${term}"`).join(" OR "));
  const url = `https://export.arxiv.org/api/query?search_query=${searchQuery}&start=0&max_results=${Math.min(100, limit * 2)}&sortBy=relevance&sortOrder=descending`;
  const xml = await http.getText("arxiv", url);
  const parsed = parser.parse(xml) as { feed: { entry?: ArxivEntry[] | ArxivEntry } };
  const entries = listify(parsed.feed.entry);
  const resources: CandidateResource[] = [];

  for (const entry of entries) {
    const absUrl = entry.id;
    const arxivRaw = absUrl.split("/abs/")[1];
    const arxivId = normaliseArxivId(arxivRaw);
    if (!arxivId) continue;
    const licenseRaw = entry["arxiv:license"] ?? "";
    if (!licenseRaw) continue;
    resources.push({
      id: `arxiv-${arxivId.replace(/\//g, "-").toLowerCase()}`,
      title: entry.title.replace(/\s+/g, " ").trim(),
      authors: listify(entry.author).map((author) => ({ name: author.name })),
      abstract: entry.summary?.replace(/\s+/g, " ").trim() ?? null,
      year: Number(entry.published.slice(0, 4)),
      publishedAt: entry.published.slice(0, 10),
      doi: entry["arxiv:doi"] ?? null,
      repository: "arxiv",
      repositoryId: arxivId,
      landingPageUrl: `https://arxiv.org/abs/${arxivId}`,
      pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
      originalPdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
      licenseRaw,
      licenseUrl: licenseRaw.startsWith("http") ? licenseRaw : null,
      subject,
      topics: terms.slice(0, 4),
      keywords: terms,
      publisher: "arXiv",
      language: "en",
      identifiers: {
        arxiv: arxivId,
        doi: entry["arxiv:doi"] ?? null,
      },
    });
    if (resources.length >= limit) break;
  }

  return resources;
}
