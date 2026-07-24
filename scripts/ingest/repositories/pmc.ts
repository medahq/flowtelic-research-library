import { XMLParser } from "fast-xml-parser";
import type { HttpClient } from "../http-client.js";
import type { CandidateResource } from "../types.js";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });

interface PmcRecord {
  OA?: {
    records?: {
      record?:
        | {
            id?: string;
            license?: string;
            link?: Array<{ href?: string; format?: string }> | { href?: string; format?: string };
          }
        | Array<{
            id?: string;
            license?: string;
            link?: Array<{ href?: string; format?: string }> | { href?: string; format?: string };
          }>;
    };
  };
}

function listify<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export async function enrichFromPmcOa(http: HttpClient, candidate: CandidateResource): Promise<CandidateResource> {
  const pmcid = candidate.identifiers?.pmcid;
  if (!pmcid) return candidate;
  const url = `https://www.ncbi.nlm.nih.gov/pmc/utils/oa/oa.fcgi?id=${encodeURIComponent(pmcid)}`;
  const xml = await http.getText("pmc", url);
  const parsed = parser.parse(xml) as PmcRecord;
  const recordNode = parsed.OA?.records?.record;
  const record = Array.isArray(recordNode) ? recordNode[0] : recordNode;
  if (!record) return candidate;
  const links = listify(record.link);
  const pdfRaw = links.find((link) => (link.format ?? "").toLowerCase() === "pdf")?.href ?? candidate.pdfUrl;
  const pdf = pdfRaw?.replace("ftp://ftp.ncbi.nlm.nih.gov/", "https://ftp.ncbi.nlm.nih.gov/");
  return {
    ...candidate,
    licenseRaw: record.license ?? candidate.licenseRaw,
    licenseUrl: record.license?.startsWith("http") ? record.license : candidate.licenseUrl,
    pdfUrl: pdf ?? candidate.pdfUrl,
    originalPdfUrl: candidate.originalPdfUrl ?? pdf ?? candidate.pdfUrl,
  };
}
