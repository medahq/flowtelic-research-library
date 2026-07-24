# Contributing to Flowtelic Research Library

Thank you for helping build a carefully curated catalogue of freely available academic and educational resources.

This project values accuracy, licence clarity, and vendor-neutral data over volume. Please read this guide before opening a pull request.

---

## Code of conduct

Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md). By contributing, you agree to uphold it.

---

## What we accept

Resources must be:

- **Open Access**, **Creative Commons**, **Public Domain**, or otherwise **freely downloadable**
- Suitable for **research**, **learning**, or **software testing**
- Described with accurate metadata, including licence and redistributability
- Free of paywalls for the version being catalogued

We do **not** accept:

- All-rights-reserved or paywalled works
- Resources with unclear or unverifiable licences
- Raw PDFs or binaries in pull requests (except licence-permitted mirrors; see below)
- Duplicate entries for the same work (prefer improving the existing record)

See [docs/catalogue.md](docs/catalogue.md) and [docs/licensing.md](docs/licensing.md) for full criteria.

---

## Ways to contribute

| Contribution | Where |
|--------------|--------|
| Add or improve a resource | `catalogue/<category>.json` |
| Propose a curated learning path | `collections/<category>/` |
| Fix documentation | `docs/`, `README.md` |
| Improve schemas | `schema/` (discuss first for breaking changes) |
| Enhance validation scripts | `scripts/` |
| Report bugs / data quality issues | GitHub Issues |

---

## Adding a resource

1. **Check for duplicates** — Search existing catalogue files by title, DOI, ISBN, or URL.
2. **Confirm the licence** — Record the exact licence and a stable `license_url`. Set `redistributable` only if redistribution is explicitly permitted.
3. **Choose a category** — Place the entry in the matching file under `catalogue/` (e.g. `psychology.json`).
4. **Assign a stable `id`** — Prefer a lowercase kebab-case slug that is unique across the entire catalogue (e.g. `psych-working-memory-overview-2019`).
5. **Fill required fields** — Follow [`schema/resource.schema.json`](schema/resource.schema.json). Use [`examples/resource.json`](examples/resource.json) as a template.
6. **Set `last_verified`** — Use an ISO-8601 date (UTC) for when you checked links and licence.
7. **Do not commit the PDF** — Link via `pdf_url` / `homepage` / `repository`. Only propose a mirror if the licence explicitly allows it (see [docs/mirrors.md](docs/mirrors.md)).

### Minimal required mindset

Every new resource should answer:

- What is it?
- Who created it?
- Where is the canonical copy?
- Under what licence may it be used?
- May it be redistributed?

If any of those are unknown, do not submit yet.

---

## Adding a collection

Collections are ordered learning paths that reference catalogue resource IDs.

1. Create or update a JSON file under `collections/<category>/`.
2. Follow [`schema/collection.schema.json`](schema/collection.schema.json).
3. Reference only resources that already exist (or are added in the same PR).
4. Keep the path focused: one audience, one learning goal, clear prerequisites.

See [docs/collections.md](docs/collections.md) and [`examples/collection.json`](examples/collection.json).

---

## Mirrors

**Never mirror copyrighted works.**

Mirrors are allowed **only** when the resource licence explicitly permits redistribution. Metadata-only entries are the default. If you believe a work should be mirrored:

1. Document the licence evidence in the resource `notes`.
2. Set `redistributable` to `true`.
3. Discuss the mirror proposal in an issue before adding large binaries.
4. Follow [docs/mirrors.md](docs/mirrors.md).

---

## Schema and script changes

- Non-breaking schema additions (optional fields) are welcome with documentation updates.
- Breaking schema changes require an issue discussion first and a `CHANGELOG.md` entry.
- Scripts under `scripts/` should remain deterministic and suitable for CI.

---

## Pull request process

1. Fork and branch from `main` (or the current default branch).
2. Keep PRs focused: one topic, category, or fix per PR when practical.
3. Run local checks when available:
   ```bash
   node scripts/validate.js
   node scripts/check-links.js
   node scripts/verify-licenses.js
   ```
4. Fill out the pull request template completely.
5. Respond to review feedback promptly.

Maintainers may request licence evidence, metadata corrections, or rejection of unsuitable materials.

---

## Versioning

- Catalogue and schema changes are tracked in [CHANGELOG.md](CHANGELOG.md).
- Consumers should pin to git tags or release artefacts under `downloads/` once published.
- See [docs/catalogue.md](docs/catalogue.md) for versioning details.

---

## Questions

Open a GitHub issue for:

- Licence edge cases
- New category proposals
- Schema design questions
- Data quality reports

Thank you for contributing carefully and helping keep this catalogue trustworthy.
