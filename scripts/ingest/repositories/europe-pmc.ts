import type { HttpClient } from "../http-client.js";
import type { CandidateResource, Subject } from "../types.js";

interface EuropePmcResult {
  id: string;
  source: string;
  title: string;
  authorString: string;
  authorList?: {
    author?: Array<{
      fullName?: string;
      firstName?: string;
      lastName?: string;
      collectiveName?: string;
    }>;
  };
  pubYear: string;
  firstPublicationDate?: string;
  journalTitle?: string;
  doi?: string;
  pmcid?: string;
  abstractText?: string;
  keywordList?: { keyword?: string[] };
  fullTextUrlList?: {
    fullTextUrl?: Array<{ url: string; documentStyle?: string; availability?: string; site?: string }>;
  };
  license?: string;
}

interface EuropePmcResponse {
  resultList: { result: EuropePmcResult[] };
}

function parseAuthors(
  authorString: string | undefined,
  authorList?: {
    author?: Array<{
      fullName?: string;
      firstName?: string;
      lastName?: string;
      collectiveName?: string;
    }>;
  },
): Array<{ name: string }> {
  const fromString = (authorString ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 10)
    .map((name) => ({ name }));
  if (fromString.length > 0) return fromString;
  return (authorList?.author ?? [])
    .map((author) => {
      if (author.fullName?.trim()) return author.fullName.trim();
      if (author.collectiveName?.trim()) return author.collectiveName.trim();
      const combined = `${author.firstName ?? ""} ${author.lastName ?? ""}`.trim();
      return combined || null;
    })
    .filter((name): name is string => Boolean(name))
    .slice(0, 10)
    .map((name) => ({ name }));
}

export async function fetchEuropePmcCandidates(
  http: HttpClient,
  subject: Subject,
  terms: string[],
  limit: number,
): Promise<CandidateResource[]> {
  const resources: CandidateResource[] = [];
  const seen = new Set<string>();
  for (const term of terms.slice(0, 8)) {
    if (resources.length >= limit * 3) break;
    const query = encodeURIComponent(
      `("${term}") AND OPEN_ACCESS:y AND HAS_PDF:y AND SRC:PMC AND PUB_TYPE:"research-article"`,
    );
    const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${query}&format=json&pageSize=25&resultType=core`;
    const data = await http.getJson<EuropePmcResponse>("europe-pmc", url);
    for (const result of data.resultList.result ?? []) {
      if (seen.has(result.id)) continue;
      seen.add(result.id);
    const fullTextUrls = result.fullTextUrlList?.fullTextUrl ?? [];
    const pdfLink =
      fullTextUrls.find(
        (item) =>
          item.site?.toLowerCase() === "europe_pmc" && item.documentStyle?.toLowerCase().includes("pdf"),
      )?.url ??
      fullTextUrls.find(
        (item) =>
          item.documentStyle?.toLowerCase().includes("pdf") ||
          item.url.toLowerCase().endsWith(".pdf"),
      )?.url ??
      null;
    const landing = result.pmcid
      ? `https://www.ncbi.nlm.nih.gov/pmc/articles/${result.pmcid}/`
      : `https://europepmc.org/article/${result.source}/${result.id}`;
    if (!pdfLink) continue;
    resources.push({
      id: `europepmc-${result.source.toLowerCase()}-${result.id.toLowerCase()}`,
      title: result.title,
      authors: parseAuthors(result.authorString, result.authorList),
      abstract: result.abstractText ?? null,
      year: Number.parseInt(result.pubYear, 10),
      publishedAt: result.firstPublicationDate?.slice(0, 10) ?? null,
      doi: result.doi ?? null,
      repository: "europe-pmc",
      repositoryId: `${result.source}:${result.id}`,
      landingPageUrl: landing,
      pdfUrl: pdfLink,
      originalPdfUrl: pdfLink,
      licenseRaw: result.license ?? "",
      licenseUrl: null,
      subject,
      topics: terms.slice(0, 4),
      keywords: result.keywordList?.keyword?.slice(0, 8) ?? terms,
      journal: result.journalTitle ?? null,
      language: "en",
      identifiers: {
        doi: result.doi ?? null,
        pmcid: result.pmcid ?? null,
      },
    });
    if (resources.length >= limit * 3) break;
    }
  }
  return resources;
}
