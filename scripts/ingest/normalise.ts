import type { LicenseId, NormalizedLicense } from "./types.js";

const LICENSE_RULES: Array<{
  pattern: RegExp;
  id: LicenseId;
  name: string;
  url: string | null;
  commercial: boolean;
  derivatives: boolean;
  attribution: boolean;
}> = [
  {
    pattern: /cc0|public domain dedication/i,
    id: "CC0-1.0",
    name: "Creative Commons CC0 1.0 Universal",
    url: "https://creativecommons.org/publicdomain/zero/1.0/",
    commercial: true,
    derivatives: true,
    attribution: false,
  },
  {
    pattern: /public domain/i,
    id: "PUBLIC-DOMAIN",
    name: "Public Domain",
    url: null,
    commercial: true,
    derivatives: true,
    attribution: false,
  },
  { pattern: /cc by[- ]?4\.0/i, id: "CC-BY-4.0", name: "Creative Commons Attribution 4.0 International", url: "https://creativecommons.org/licenses/by/4.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /cc by[- ]?3\.0/i, id: "CC-BY-3.0", name: "Creative Commons Attribution 3.0", url: "https://creativecommons.org/licenses/by/3.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /cc by[- ]?2\.5/i, id: "CC-BY-2.5", name: "Creative Commons Attribution 2.5", url: "https://creativecommons.org/licenses/by/2.5/", commercial: true, derivatives: true, attribution: true },
  { pattern: /cc by[- ]?2\.0/i, id: "CC-BY-2.0", name: "Creative Commons Attribution 2.0", url: "https://creativecommons.org/licenses/by/2.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /cc by-sa[- ]?4\.0/i, id: "CC-BY-SA-4.0", name: "Creative Commons Attribution-ShareAlike 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /cc by-sa[- ]?3\.0/i, id: "CC-BY-SA-3.0", name: "Creative Commons Attribution-ShareAlike 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /cc by-nc-nd[- ]?4\.0/i, id: "CC-BY-NC-ND-4.0", name: "Creative Commons Attribution-NonCommercial-NoDerivatives 4.0", url: "https://creativecommons.org/licenses/by-nc-nd/4.0/", commercial: false, derivatives: false, attribution: true },
  { pattern: /cc by-nc-nd[- ]?3\.0/i, id: "CC-BY-NC-ND-3.0", name: "Creative Commons Attribution-NonCommercial-NoDerivatives 3.0", url: "https://creativecommons.org/licenses/by-nc-nd/3.0/", commercial: false, derivatives: false, attribution: true },
  { pattern: /cc by-nc-sa[- ]?4\.0/i, id: "CC-BY-NC-SA-4.0", name: "Creative Commons Attribution-NonCommercial-ShareAlike 4.0", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/", commercial: false, derivatives: true, attribution: true },
  { pattern: /cc by-nc-sa[- ]?3\.0/i, id: "CC-BY-NC-SA-3.0", name: "Creative Commons Attribution-NonCommercial-ShareAlike 3.0", url: "https://creativecommons.org/licenses/by-nc-sa/3.0/", commercial: false, derivatives: true, attribution: true },
  { pattern: /cc by-nc[- ]?4\.0/i, id: "CC-BY-NC-4.0", name: "Creative Commons Attribution-NonCommercial 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/", commercial: false, derivatives: true, attribution: true },
  { pattern: /cc by-nc[- ]?3\.0/i, id: "CC-BY-NC-3.0", name: "Creative Commons Attribution-NonCommercial 3.0", url: "https://creativecommons.org/licenses/by-nc/3.0/", commercial: false, derivatives: true, attribution: true },
  { pattern: /cc by-nd[- ]?4\.0/i, id: "CC-BY-ND-4.0", name: "Creative Commons Attribution-NoDerivatives 4.0", url: "https://creativecommons.org/licenses/by-nd/4.0/", commercial: true, derivatives: false, attribution: true },
  { pattern: /cc by-nd[- ]?3\.0/i, id: "CC-BY-ND-3.0", name: "Creative Commons Attribution-NoDerivatives 3.0", url: "https://creativecommons.org/licenses/by-nd/3.0/", commercial: true, derivatives: false, attribution: true },
  { pattern: /^cc by$/i, id: "CC-BY-4.0", name: "Creative Commons Attribution", url: "https://creativecommons.org/licenses/by/4.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /^cc by-sa$/i, id: "CC-BY-SA-4.0", name: "Creative Commons Attribution-ShareAlike", url: "https://creativecommons.org/licenses/by-sa/4.0/", commercial: true, derivatives: true, attribution: true },
  { pattern: /^cc by-nc$/i, id: "CC-BY-NC-4.0", name: "Creative Commons Attribution-NonCommercial", url: "https://creativecommons.org/licenses/by-nc/4.0/", commercial: false, derivatives: true, attribution: true },
  { pattern: /^cc by-nd$/i, id: "CC-BY-ND-4.0", name: "Creative Commons Attribution-NoDerivatives", url: "https://creativecommons.org/licenses/by-nd/4.0/", commercial: true, derivatives: false, attribution: true },
  { pattern: /^cc by-nc-sa$/i, id: "CC-BY-NC-SA-4.0", name: "Creative Commons Attribution-NonCommercial-ShareAlike", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/", commercial: false, derivatives: true, attribution: true },
  { pattern: /^cc by-nc-nd$/i, id: "CC-BY-NC-ND-4.0", name: "Creative Commons Attribution-NonCommercial-NoDerivatives", url: "https://creativecommons.org/licenses/by-nc-nd/4.0/", commercial: false, derivatives: false, attribution: true },
];

export function normaliseDoi(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = input.trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "");
  return value || null;
}

export function normaliseArxivId(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = input.trim().replace(/^arxiv:/i, "").replace(/v\d+$/i, "");
  return value || null;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normaliseLicense(sourceValue: string, licenseUrl: string | null, verifiedFrom: string): NormalizedLicense | null {
  const raw = sourceValue?.trim();
  if (!raw) return null;
  const matched = LICENSE_RULES.find((rule) => rule.pattern.test(raw) || (licenseUrl ? rule.pattern.test(licenseUrl) : false));
  if (matched) {
    return {
      id: matched.id,
      name: matched.name,
      url: licenseUrl ?? matched.url,
      sourceValue: raw,
      verified: true,
      verifiedFrom,
      redistributable: true,
      commercialReuseAllowed: matched.commercial,
      derivativesAllowed: matched.derivatives,
      attributionRequired: matched.attribution,
    };
  }
  if (!licenseUrl) {
    return null;
  }
  return {
    id: "OTHER-OPEN",
    name: "Other Open License",
    url: licenseUrl,
    sourceValue: raw,
    verified: true,
    verifiedFrom,
    redistributable: true,
    commercialReuseAllowed: false,
    derivativesAllowed: false,
    attributionRequired: true,
  };
}
