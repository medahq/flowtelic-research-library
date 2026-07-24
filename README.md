# Flowtelic Research Library

A curated, vendor-neutral catalogue of freely available academic and educational resources.

This repository is **not** a dump of PDFs. It is a structured metadata library describing open-access papers, books, videos, datasets, and other educational materials that are suitable for research, learning, and software testing.

The catalogue is consumed by [Flowtelic](https://flowtelic.com), but the data model and contribution process are deliberately vendor-neutral so any application, researcher, or educator can use it.

---

## Motivation

Open knowledge is abundant—and fragmented. Valuable materials are scattered across publishers, repositories, university sites, and archival projects. Licences are inconsistent, metadata is incomplete, and redistributability is often unclear.

Flowtelic Research Library exists to provide a single, carefully curated source of truth for:

- **What** freely available resources exist
- **Where** they can be obtained
- **Under what licence** they may be used
- **Whether** they may be mirrored or redistributed

By separating metadata from binary assets, the project stays lightweight, auditable, and legally careful while remaining useful at scale.

---

## Goals

| Goal | Description |
|------|-------------|
| **Human-browsable** | Clear categories, collections, and documentation |
| **Machine-consumable** | Stable JSON schemas and generated indexes |
| **Versioned** | Semantic versioning of the catalogue and schemas |
| **Documented** | Explicit rules for licences, mirrors, and contributions |
| **Community-driven** | Pull-request workflow with review and automation |
| **Scalable** | Designed for tens of thousands of resources |

---

## Repository structure

```
/
├── catalogue/          # Category-level resource catalogues (JSON)
├── collections/        # Curated learning paths
├── mirrors/            # Redistributable mirrored files only (when permitted)
├── downloads/          # Generated exports and indexes (not raw PDFs)
├── schema/             # JSON Schema definitions
├── docs/               # Project documentation
├── scripts/            # Validation, link checks, index generation
├── examples/           # Example resource and collection records
└── .github/            # Issue/PR templates and CI workflows
```

| Path | Purpose |
|------|---------|
| `catalogue/` | One JSON file per subject area listing resource metadata |
| `collections/` | Ordered learning paths that reference catalogue entries |
| `mirrors/` | Optional local copies of works whose licences permit redistribution |
| `downloads/` | Generated CSV/JSON/ZIP/search-index artefacts for releases |
| `schema/` | Canonical schemas for resources and collections |
| `docs/` | Licensing, mirrors, catalogue usage, collections, and roadmap |
| `scripts/` | Automation for validation, link health, licences, and indexing |
| `examples/` | Sample records for contributors |

---

## Resource lifecycle

Every resource moves through a clear lifecycle:

1. **Discover** — Identify an open-access, Creative Commons, public-domain, or otherwise freely downloadable work.
2. **Describe** — Capture metadata according to [`schema/resource.schema.json`](schema/resource.schema.json).
3. **Verify** — Confirm licence terms, URLs, and redistributability. Set `last_verified`.
4. **Catalogue** — Add the record to the appropriate file under `catalogue/`.
5. **Collect** *(optional)* — Reference the resource from one or more curated collections.
6. **Mirror** *(optional)* — Only if the licence **explicitly** permits redistribution; otherwise store metadata only.
7. **Maintain** — Re-check links and licences periodically; update or retire stale entries via pull requests.

Resources are never accepted solely because a PDF is downloadable. Licence clarity and suitability for research/learning are required.

---

## Contributing

Contributions are welcome. Please read:

- [CONTRIBUTING.md](CONTRIBUTING.md) — how to propose resources, collections, and schema changes
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards
- [docs/licensing.md](docs/licensing.md) — acceptable licences and redistributability
- [docs/mirrors.md](docs/mirrors.md) — mirror policy

**Quick start for a new resource**

1. Fork the repository and create a branch.
2. Add a resource object to the relevant file in `catalogue/` (or propose a new category).
3. Follow the schema; see [`examples/resource.json`](examples/resource.json).
4. Do **not** commit PDFs or other binaries unless the work is explicitly redistributable and intended for `mirrors/`.
5. Open a pull request using the provided template.

---

## Licensing philosophy

Two layers of licensing apply:

1. **This repository** (metadata, schemas, scripts, documentation) is released under the [MIT License](LICENSE). Metadata contributions are accepted under the same terms.
2. **Individual resources** retain the licences assigned by their authors or publishers. Catalogue entries must record `license`, `license_url`, and `redistributable` accurately.

**Never mirror copyrighted works.** Mirrors may contain only material whose licence explicitly permits redistribution. When in doubt, store metadata only and link to the canonical source.

See [docs/licensing.md](docs/licensing.md) for the full policy and supported licences.

---

## Roadmap

Near-term priorities:

- Populate seed catalogues across core disciplines
- Harden validation (schema, duplicates, checksums, link health)
- Publish versioned export artefacts under `downloads/`
- Grow curated collections and contribution tooling

Longer-term plans are documented in [docs/roadmap.md](docs/roadmap.md).

---

## Populating the library

### Install

```bash
git clone https://github.com/medahq/flowtelic-research-library.git
cd flowtelic-research-library
npm install
```

### Configure

```bash
cp .env.example .env
```

Set:

```dotenv
OPENALEX_API_KEY=your_openalex_api_key
CONTACT_EMAIL=your@email.example
USER_AGENT=FlowtelicResearchLibrary/1.0
```

Create an OpenAlex API key:

- https://openalex.org/
- https://developers.openalex.org/api-reference/authentication

All outbound requests include an identifiable `User-Agent`; when `CONTACT_EMAIL` is set it is appended for repository operators.

### Test with a dry run

```bash
npm run ingest:dry-run -- --subject mathematics --limit 5
```

Dry runs call live repository APIs and verify candidate PDF links but do not write catalogue or collection files.

### Populate one subject

```bash
npm run ingest:mathematics -- --limit 20
```

### Populate the complete starter library

```bash
npm run ingest
```

### Resume an interrupted run

```bash
npm run ingest:resume
```

### Validate output

```bash
npm run validate
npm run check-links
```

### Regenerate exports

```bash
npm run generate
```

If a provider daily allowance is reached (for example OpenAlex), ingestion stops cleanly and can be resumed later with checkpoints instead of bypassing rate limits.

---

## FAQ

**Is this a PDF repository?**  
No. It is a metadata catalogue. Binary files appear in `mirrors/` only when redistribution is explicitly allowed.

**Can I use this data outside Flowtelic?**  
Yes. The catalogue is vendor-neutral and MIT-licensed. Individual resource licences still apply to the works themselves.

**What makes a resource acceptable?**  
It must be open access, Creative Commons, public domain, or otherwise freely downloadable, with a clear licence, and suitable for research, learning, or software testing. See [docs/catalogue.md](docs/catalogue.md).

**Why not store everything locally?**  
Legal risk, storage cost, and duplication. Linking to canonical sources keeps the project honest and maintainable. Mirroring is an explicit, licence-gated exception.

**How are breaking schema changes handled?**  
Schemas are versioned. Breaking changes are announced in [CHANGELOG.md](CHANGELOG.md) and coordinated with consumers before release.

**How do I report a bad link or incorrect licence?**  
Open an issue using the bug or data-quality template under [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/).

**Will you accept paywalled or all-rights-reserved works?**  
No. Only freely available materials with appropriate licences are in scope.

---

## Documentation

| Document | Description |
|----------|-------------|
| [docs/catalogue.md](docs/catalogue.md) | Catalogue format, categories, and acceptance criteria |
| [docs/collections.md](docs/collections.md) | Learning-path collections |
| [docs/licensing.md](docs/licensing.md) | Supported licences and redistributability |
| [docs/mirrors.md](docs/mirrors.md) | Mirror policy |
| [docs/roadmap.md](docs/roadmap.md) | Future plans |
| [schema/README.md](schema/README.md) | Schema overview and versioning |

---

## Licence

Copyright © 2026 Meda Technologies Ltd.

This project’s source and metadata are licensed under the [MIT License](LICENSE).  
Referenced works remain under their respective licences.
