import { HostRateLimiter } from "./rate-limiter.js";
import type { PdfVerification } from "./types.js";

function looksLikePdf(bytes: Uint8Array): boolean {
  const prefix = Buffer.from(bytes.slice(0, 5)).toString("utf8");
  return prefix === "%PDF-";
}

function isHtml(bytes: Uint8Array): boolean {
  const prefix = Buffer.from(bytes.slice(0, 200)).toString("utf8").toLowerCase();
  return prefix.includes("<html") || prefix.includes("<!doctype html") || prefix.includes("captcha");
}

export async function verifyPdfUrl(
  limiter: HostRateLimiter,
  url: string,
  userAgent: string,
): Promise<PdfVerification> {
  const request = async (method: "HEAD" | "GET", range = false): Promise<Response> => {
    const parsed = new URL(url);
    return limiter.schedule(`pdf:${parsed.host}`, () =>
      fetch(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
        headers: {
          "user-agent": userAgent,
          accept: "application/pdf,*/*;q=0.8",
          ...(range ? { range: "bytes=0-4095" } : {}),
        },
      }),
    );
  };

  try {
    let headResponse = await request("HEAD");
    if ([403, 405].includes(headResponse.status) || !headResponse.ok) {
      headResponse = await request("GET", true);
    }
    if (!headResponse.ok) {
      return {
        ok: false,
        finalUrl: headResponse.url || null,
        status: headResponse.status,
        contentType: headResponse.headers.get("content-type"),
        fileSizeBytes: null,
        redirectCount: 0,
        reasonCode: "PDF_UNREACHABLE",
        reason: `HTTP ${headResponse.status}`,
      };
    }
    const contentType = headResponse.headers.get("content-type");
    const contentLength = headResponse.headers.get("content-length");
    if (contentType?.includes("application/pdf")) {
      return {
        ok: true,
        finalUrl: headResponse.url || url,
        status: headResponse.status,
        contentType,
        fileSizeBytes: contentLength ? Number(contentLength) : null,
        redirectCount: 0,
      };
    }
    const probe = await request("GET", true);
    if (!probe.ok) {
      return {
        ok: false,
        finalUrl: probe.url || null,
        status: probe.status,
        contentType: probe.headers.get("content-type"),
        fileSizeBytes: null,
        redirectCount: 0,
        reasonCode: "PDF_UNREACHABLE",
        reason: `GET probe failed with HTTP ${probe.status}`,
      };
    }
    const bytes = new Uint8Array(await probe.arrayBuffer());
    if (isHtml(bytes)) {
      return {
        ok: false,
        finalUrl: probe.url || url,
        status: probe.status,
        contentType: probe.headers.get("content-type"),
        fileSizeBytes: null,
        redirectCount: 0,
        reasonCode: "PDF_NOT_DIRECT",
        reason: "Response appears to be HTML, not a PDF",
      };
    }
    if (!looksLikePdf(bytes)) {
      return {
        ok: false,
        finalUrl: probe.url || url,
        status: probe.status,
        contentType: probe.headers.get("content-type"),
        fileSizeBytes: null,
        redirectCount: 0,
        reasonCode: "PDF_NOT_DIRECT",
        reason: "Missing PDF magic bytes",
      };
    }
    return {
      ok: true,
      finalUrl: probe.url || url,
      status: probe.status,
      contentType: probe.headers.get("content-type"),
      fileSizeBytes: probe.headers.get("content-length")
        ? Number(probe.headers.get("content-length"))
        : null,
      redirectCount: 0,
    };
  } catch (error) {
    return {
      ok: false,
      finalUrl: null,
      status: null,
      contentType: null,
      fileSizeBytes: null,
      redirectCount: 0,
      reasonCode: "PDF_UNREACHABLE",
      reason: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
