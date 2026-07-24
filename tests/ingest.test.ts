import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { normaliseArxivId, normaliseDoi, normaliseLicense } from "../scripts/ingest/normalise.js";
import { deduplicate } from "../scripts/ingest/deduplicate.js";
import { saveCheckpoint, loadCheckpoint } from "../scripts/ingest/checkpoint.js";
import { toCsv } from "../scripts/ingest/generate-exports.js";
import { fetchArxivCandidates } from "../scripts/ingest/repositories/arxiv.js";
import { verifyPdfUrl } from "../scripts/ingest/verify-pdf.js";
import { HostRateLimiter } from "../scripts/ingest/rate-limiter.js";

describe("normalisation", () => {
  it("normalises DOI values", () => {
    expect(normaliseDoi("https://doi.org/10.1000/ABC")).toBe("10.1000/abc");
  });

  it("normalises arXiv identifiers", () => {
    expect(normaliseArxivId("arXiv:2401.12345v3")).toBe("2401.12345");
  });

  it("maps known licences", () => {
    const license = normaliseLicense("CC BY 4.0", null, "test");
    expect(license?.id).toBe("CC-BY-4.0");
  });
});

describe("deduplication", () => {
  it("removes duplicate DOI entries", () => {
    const base = {
      subtitle: null,
      authors: ["X"],
      publisher: null,
      isbn: null,
      type: "paper" as const,
      category: "psychology" as const,
      topics: [],
      keywords: [],
      language: "en",
      license: "CC-BY-4.0",
      license_url: null,
      repository: "https://example.org",
      homepage: "https://example.org",
      pdf_url: "https://example.org/a.pdf",
      mirror_url: null,
      checksum_sha256: null,
      pages: null,
      filesize: null,
      contains_images: false,
      contains_tables: false,
      contains_equations: false,
      contains_code: false,
      ocr_required: false,
      difficulty: "intermediate" as const,
      reading_time_minutes: null,
      abstract: null,
      redistributable: true,
      last_verified: "2026-07-24",
      notes: null,
    };
    const deduped = deduplicate([
      { ...base, id: "a", title: "A", year: 2024, doi: "10.1/x" },
      { ...base, id: "b", title: "A Duplicate", year: 2024, doi: "https://doi.org/10.1/X" },
    ]);
    expect(deduped.resources).toHaveLength(1);
    expect(deduped.duplicateIds).toContain("b");
  });
});

describe("checkpoint", () => {
  it("saves and reloads checkpoint", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "checkpoint-"));
    await saveCheckpoint(dir, {
      subject: "psychology",
      repository: "openalex",
      cursor: "abc",
      acceptedIds: ["x"],
      rejectedIds: ["y"],
      remainingTarget: 2,
      timestamp: new Date().toISOString(),
      importerVersion: "1.0.0",
    });
    const loaded = await loadCheckpoint(dir);
    expect(loaded?.subject).toBe("psychology");
    expect(loaded?.acceptedIds).toEqual(["x"]);
  });
});

describe("csv export", () => {
  it("renders CSV with required headings", () => {
    const csv = toCsv([
      {
        id: "a",
        title: "A",
        subtitle: null,
        authors: ["X"],
        year: 2024,
        publisher: null,
        doi: null,
        isbn: null,
        type: "paper",
        category: "psychology",
        topics: ["memory"],
        keywords: [],
        language: "en",
        license: "CC-BY-4.0",
        license_url: null,
        repository: "https://example.org",
        homepage: "https://example.org",
        pdf_url: "https://example.org/a.pdf",
        mirror_url: null,
        checksum_sha256: null,
        pages: null,
        filesize: null,
        contains_images: false,
        contains_tables: false,
        contains_equations: false,
        contains_code: false,
        ocr_required: false,
        difficulty: "intermediate",
        reading_time_minutes: null,
        abstract: null,
        redistributable: true,
        last_verified: "2026-07-24",
        notes: null,
      },
    ]);
    expect(csv).toContain("id,subject,type,title");
    expect(csv).toContain("CC-BY-4.0");
  });
});

describe("mapping and verification", () => {
  it("parses arXiv atom feed", async () => {
    const fakeClient = {
      getText: vi.fn().mockResolvedValue(`<?xml version="1.0"?><feed><entry><id>http://arxiv.org/abs/2401.12345v1</id><title>Test Paper</title><summary>Abstract</summary><published>2024-01-02T00:00:00Z</published><author><name>Jane Doe</name></author><arxiv:license>http://creativecommons.org/licenses/by/4.0/</arxiv:license></entry></feed>`),
    };
    const result = await fetchArxivCandidates(fakeClient as never, "mathematics", ["probability"], 1);
    expect(result[0]?.id).toContain("arxiv-2401.12345");
  });

  it("rejects HTML in pdf verification", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(new Response("<html>login</html>", { status: 200, headers: { "content-type": "text/html" } }))
        .mockResolvedValueOnce(new Response("<html>login</html>", { status: 200, headers: { "content-type": "text/html" } })),
    );
    const limiter = new HostRateLimiter({ "pdf:example.org": { maxConcurrent: 1, minimumDelayMs: 1 } });
    const result = await verifyPdfUrl(limiter, "https://example.org/file.pdf", "agent");
    expect(result.ok).toBe(false);
    expect(result.reasonCode).toBe("PDF_NOT_DIRECT");
  });
});

describe("live api tests", () => {
  it.skipIf(process.env.LIVE_API_TESTS !== "true")("can reach europe pmc api", async () => {
    const response = await fetch("https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=memory%20AND%20OPEN_ACCESS:y&format=json&pageSize=1");
    expect(response.ok).toBe(true);
  });
});
