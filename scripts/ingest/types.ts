export const SUBJECTS = [
  "psychology",
  "economics",
  "behavioural-science",
  "storytelling",
  "mathematics",
  "chemistry",
  "biology",
] as const;

export type Subject = (typeof SUBJECTS)[number];

export const REPOSITORIES = ["openalex", "arxiv", "europe-pmc", "pmc", "doaj"] as const;
export type RepositoryId = (typeof REPOSITORIES)[number];

export type LicenseId =
  | "CC0-1.0"
  | "CC-BY-2.0"
  | "CC-BY-2.5"
  | "CC-BY-3.0"
  | "CC-BY-4.0"
  | "CC-BY-SA-3.0"
  | "CC-BY-SA-4.0"
  | "CC-BY-NC-3.0"
  | "CC-BY-NC-4.0"
  | "CC-BY-ND-3.0"
  | "CC-BY-ND-4.0"
  | "CC-BY-NC-SA-3.0"
  | "CC-BY-NC-SA-4.0"
  | "CC-BY-NC-ND-3.0"
  | "CC-BY-NC-ND-4.0"
  | "PUBLIC-DOMAIN"
  | "OTHER-OPEN";

export interface Author {
  name: string;
  orcid?: string | null;
}

export interface CandidateResource {
  id: string;
  title: string;
  authors: Author[];
  abstract: string | null;
  year: number;
  publishedAt?: string | null;
  doi?: string | null;
  repository: RepositoryId;
  repositoryId: string;
  landingPageUrl: string;
  pdfUrl: string | null;
  originalPdfUrl?: string | null;
  licenseRaw: string;
  licenseUrl: string | null;
  subject: Subject;
  topics: string[];
  keywords: string[];
  publisher?: string | null;
  journal?: string | null;
  volume?: string | null;
  issue?: string | null;
  pagesText?: string | null;
  language?: string | null;
  identifiers?: {
    doi?: string | null;
    pmcid?: string | null;
    pmid?: string | null;
    arxiv?: string | null;
    openalex?: string | null;
  };
}

export interface NormalizedLicense {
  id: LicenseId;
  name: string;
  url: string | null;
  sourceValue: string;
  verified: boolean;
  verifiedFrom: string;
  redistributable: boolean;
  commercialReuseAllowed: boolean;
  derivativesAllowed: boolean;
  attributionRequired: boolean;
}

export interface PdfVerification {
  ok: boolean;
  finalUrl: string | null;
  status: number | null;
  contentType: string | null;
  fileSizeBytes: number | null;
  redirectCount: number;
  reasonCode?: RejectionReasonCode;
  reason?: string;
}

export interface CatalogueResource {
  id: string;
  title: string;
  subtitle: string | null;
  authors: string[];
  year: number;
  publisher: string | null;
  doi: string | null;
  isbn: string | null;
  type: "paper";
  category: Subject;
  topics: string[];
  keywords: string[];
  language: string;
  license: string;
  license_url: string | null;
  repository: string | null;
  homepage: string | null;
  pdf_url: string | null;
  mirror_url: string | null;
  checksum_sha256: string | null;
  pages: number | null;
  filesize: number | null;
  contains_images: boolean;
  contains_tables: boolean;
  contains_equations: boolean;
  contains_code: boolean;
  ocr_required: boolean;
  difficulty: "introductory" | "intermediate" | "advanced" | "expert" | null;
  reading_time_minutes: number | null;
  abstract: string | null;
  redistributable: boolean;
  last_verified: string;
  notes: string | null;
  repository_id?: string;
  pdf_verified?: boolean;
  pdf_verified_at?: string;
  relevance_score?: number;
  relevance_reasons?: string[];
  source_identifiers?: Record<string, string>;
  alternatives?: Array<{
    repository: string;
    landingPageUrl: string;
    pdfUrl: string | null;
  }>;
}

export type RejectionReasonCode =
  | "NO_EXPLICIT_LICENSE"
  | "LICENSE_NOT_ALLOWED"
  | "NO_PDF_URL"
  | "PDF_NOT_DIRECT"
  | "PDF_UNREACHABLE"
  | "PDF_LOGIN_REQUIRED"
  | "SHORT_LIVED_URL"
  | "MISSING_TITLE"
  | "MISSING_AUTHOR"
  | "IRRELEVANT"
  | "DUPLICATE"
  | "INVALID_METADATA"
  | "RATE_LIMITED"
  | "API_ERROR";

export interface RejectedCandidate {
  repository: RepositoryId;
  repositoryId: string;
  title: string;
  reasonCode: RejectionReasonCode;
  reason: string;
  subject: Subject;
}

export interface IngestOptions {
  dryRun: boolean;
  subject?: Subject;
  limit?: number;
  repository?: RepositoryId;
  resume: boolean;
  refresh: boolean;
  verifyExisting: boolean;
}
