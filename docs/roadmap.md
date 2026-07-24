# Roadmap

This roadmap describes intended direction for the Flowtelic Research Library. It is aspirational and will evolve as contributors join.

---

## Phase 0 — Foundation *(current)*

- [x] Repository structure and documentation
- [x] Resource and collection schemas
- [x] Empty subject catalogues
- [x] Contribution, conduct, and licensing policies
- [x] Placeholder validation scripts and CI workflows
- [ ] First tagged `0.1.0` release of the empty scaffold

---

## Phase 1 — Seed catalogue

- Populate high-quality seed entries across core disciplines
- Prefer clearly licensed CC / public-domain / OA works with stable URLs
- Establish review norms for licence evidence and metadata quality
- Add a small number of exemplary collections (e.g. introductory learning paths)

---

## Phase 2 — Automation hardening

- Full JSON Schema validation in CI
- Duplicate ID and near-duplicate detection (DOI/ISBN/title heuristics)
- Link checking with rate limiting and allowlists
- Licence identifier normalisation and `redistributable` consistency checks
- Optional checksum verification for mirrored artefacts
- Formatting checks for JSON (stable key order / pretty-print rules)

---

## Phase 3 — Releases and consumption

- Generated artefacts under `downloads/`:
  - Full catalogue JSON
  - Per-category CSV exports
  - Search indexes
  - Release ZIP bundles of metadata
- Tagged releases with changelog notes
- Documented consumption patterns for applications (including Flowtelic and third parties)

---

## Phase 4 — Scale and community

- Contributor tooling (templates, linters, ID suggestions)
- Additional categories as demand appears
- Mirror storage strategy (LFS or external) for redistributable works only
- Periodic re-verification campaigns for links and licences
- Guidance for educators building collections at scale

---

## Non-goals

- Becoming a piracy mirror or general PDF host
- Cataloguing paywalled or all-rights-reserved corpora
- Encoding Flowtelic-only proprietary fields into the core schema
- Guaranteeing permanent availability of third-party URLs (we verify and update; we do not control upstream hosts)

---

## Success metrics

- Accurate licences and redistributability flags
- Growing set of curated collections with clear pedagogy
- CI that catches schema, duplicate, and link regressions
- External consumers successfully ingesting versioned exports

Suggestions welcome via GitHub issues.
