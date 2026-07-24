import type { CandidateResource, CatalogueResource, RejectedCandidate } from "./types.js";
import { normaliseLicense } from "./normalise.js";

export function toCatalogueResource(
  candidate: CandidateResource,
  relevance: { score: number; reasons: string[] },
  verification: { ok: boolean; finalUrl: string | null; contentType: string | null; fileSizeBytes: number | null },
): { resource: CatalogueResource | null; rejection?: RejectedCandidate } {
  if (!candidate.title.trim()) {
    return {
      resource: null,
      rejection: {
        repository: candidate.repository,
        repositoryId: candidate.repositoryId,
        title: candidate.title,
        reasonCode: "MISSING_TITLE",
        reason: "Missing title",
        subject: candidate.subject,
      },
    };
  }
  if (!candidate.authors.length) {
    return {
      resource: null,
      rejection: {
        repository: candidate.repository,
        repositoryId: candidate.repositoryId,
        title: candidate.title,
        reasonCode: "MISSING_AUTHOR",
        reason: "Missing authors",
        subject: candidate.subject,
      },
    };
  }
  if (!Number.isInteger(candidate.year) || candidate.year < 1000 || candidate.year > 2100) {
    return {
      resource: null,
      rejection: {
        repository: candidate.repository,
        repositoryId: candidate.repositoryId,
        title: candidate.title,
        reasonCode: "INVALID_METADATA",
        reason: "Invalid publication year",
        subject: candidate.subject,
      },
    };
  }
  const normalizedLicense = normaliseLicense(candidate.licenseRaw, candidate.licenseUrl, candidate.repository);
  if (!normalizedLicense) {
    return {
      resource: null,
      rejection: {
        repository: candidate.repository,
        repositoryId: candidate.repositoryId,
        title: candidate.title,
        reasonCode: "NO_EXPLICIT_LICENSE",
        reason: "No recognised explicit licence metadata",
        subject: candidate.subject,
      },
    };
  }
  if (!verification.ok) {
    return {
      resource: null,
      rejection: {
        repository: candidate.repository,
        repositoryId: candidate.repositoryId,
        title: candidate.title,
        reasonCode: "PDF_NOT_DIRECT",
        reason: "PDF verification failed",
        subject: candidate.subject,
      },
    };
  }
  if (relevance.score < 0.2) {
    return {
      resource: null,
      rejection: {
        repository: candidate.repository,
        repositoryId: candidate.repositoryId,
        title: candidate.title,
        reasonCode: "IRRELEVANT",
        reason: "Relevance score below threshold",
        subject: candidate.subject,
      },
    };
  }

  const nowIso = new Date().toISOString();
  const lastVerified = nowIso.slice(0, 10);
  return {
    resource: {
      id: candidate.id,
      title: candidate.title,
      subtitle: null,
      authors: candidate.authors.map((author) => author.name),
      year: candidate.year,
      publisher: candidate.publisher ?? candidate.journal ?? null,
      doi: candidate.doi ?? null,
      isbn: null,
      type: "paper",
      category: candidate.subject,
      topics: candidate.topics,
      keywords: candidate.keywords,
      language: candidate.language ?? "en",
      license: normalizedLicense.id,
      license_url: normalizedLicense.url,
      repository: candidate.landingPageUrl,
      homepage: candidate.landingPageUrl,
      pdf_url: verification.finalUrl ?? candidate.pdfUrl,
      mirror_url: null,
      checksum_sha256: null,
      pages: null,
      filesize: verification.fileSizeBytes,
      contains_images: false,
      contains_tables: false,
      contains_equations: false,
      contains_code: false,
      ocr_required: false,
      difficulty: "intermediate",
      reading_time_minutes: null,
      abstract: candidate.abstract,
      redistributable: normalizedLicense.redistributable,
      last_verified: lastVerified,
      notes: `${candidate.repository}; license=${normalizedLicense.sourceValue}; verified_pdf=${nowIso}; content_type=${verification.contentType ?? "unknown"}`,
      repository_id: candidate.repositoryId,
      pdf_verified: true,
      pdf_verified_at: nowIso,
      relevance_score: Number(relevance.score.toFixed(3)),
      relevance_reasons: relevance.reasons,
      source_identifiers: Object.fromEntries(
        Object.entries(candidate.identifiers ?? {}).filter(([, value]) => Boolean(value)),
      ) as Record<string, string>,
    },
  };
}
