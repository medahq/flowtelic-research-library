# Catalogue

The `catalogue/` directory is the primary store of resource metadata.

Each subject area has one JSON file containing an **array** of resource objects that validate against [`schema/resource.schema.json`](../schema/resource.schema.json).

---

## What constitutes an acceptable resource

A resource may be added when **all** of the following are true:

1. **Freely available** — Open Access, Creative Commons, Public Domain, or otherwise freely downloadable without payment or institutional login for the version being described.
2. **Licence is clear** — A verifiable licence (or public-domain dedication) can be recorded with a stable `license_url` when one exists.
3. **Suitable purpose** — Useful for research, learning, or software testing (e.g. parsing PDFs, building search indexes, evaluating reading tools).
4. **Metadata complete enough** — At minimum: `id`, `title`, `authors`, `year`, `type`, `category`, `language`, `license`, `redistributable`, `last_verified`, plus at least one of `homepage`, `repository`, or `pdf_url`.
5. **Not a duplicate** — The same work is not already catalogued under another `id` (improve the existing record instead).

Materials that are merely “findable as a PDF on the web” without redistributable or open terms are **out of scope**.

---

## Categories

| File | Subject |
|------|---------|
| `psychology.json` | Psychology |
| `economics.json` | Economics |
| `behavioural-science.json` | Behavioural science |
| `storytelling.json` | Storytelling & narrative |
| `mathematics.json` | Mathematics |
| `chemistry.json` | Chemistry |
| `biology.json` | Biology |
| `computer-science.json` | Computer science |
| `philosophy.json` | Philosophy |
| `physics.json` | Physics |

New categories require a documentation and schema update (enum + file + collection folder).

---

## File format

```json
[
  {
    "id": "unique-kebab-case-id",
    "title": "...",
    "authors": ["..."],
    "year": 2020,
    "type": "paper",
    "category": "psychology",
    "language": "en",
    "license": "CC-BY-4.0",
    "redistributable": true,
    "last_verified": "2026-07-24"
  }
]
```

Empty catalogues use `[]`.

See [`examples/resource.json`](../examples/resource.json) for a fully populated example.

---

## Identifiers

- IDs are **stable**. Once published, do not reuse an `id` for a different work.
- Prefer descriptive kebab-case: `psych-attention-review-2018`.
- Uniqueness is global across all catalogue files.

---

## Versioning

- Catalogue data evolves continuously via pull requests.
- Schema-compatible changes do not require a major version bump.
- Breaking schema changes and export-format changes are versioned and recorded in [`CHANGELOG.md`](../CHANGELOG.md).
- Consumers should pin to git commits or release tags, and prefer generated artefacts in `downloads/` once releases are published.

---

## Contribution process (summary)

1. Verify licence and availability.
2. Add or update the resource object in the correct category file.
3. Run validation scripts.
4. Open a pull request.

Full process: [`CONTRIBUTING.md`](../CONTRIBUTING.md).

---

## Relationship to collections and mirrors

- **Collections** reference catalogue `id` values; they do not duplicate full metadata.
- **Mirrors** may store binaries only when `redistributable` is `true` and policy in [`mirrors.md`](mirrors.md) is satisfied.
- **Downloads** hold generated exports, not catalogue source records.
