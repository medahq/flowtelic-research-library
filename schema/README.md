# Schemas

This directory defines the canonical JSON Schema documents for the Flowtelic Research Library.

| File | Purpose |
|------|---------|
| [`resource.schema.json`](resource.schema.json) | Metadata for a single catalogue entry |
| [`collection.schema.json`](collection.schema.json) | Curated, ordered learning paths |

Schemas use **JSON Schema draft 2020-12**.

---

## Versioning

- Schemas follow [Semantic Versioning](https://semver.org/).
- **Additive** optional fields are minor changes.
- **Breaking** changes (renames, removals, stricter required fields, incompatible enums) are major changes and require a `CHANGELOG.md` entry plus discussion.
- Catalogue files and examples should validate against the schemas in this directory on the same branch.

---

## Catalogue file shape

Each file under `catalogue/` is a JSON **array** of resource objects:

```json
[
  { "id": "example-resource", "...": "..." }
]
```

Empty catalogues are valid and use `[]`.

---

## Collection file shape

Each collection is a single JSON **object** validating against `collection.schema.json`, typically stored as:

```text
collections/<category>/<collection-id>.json
```

---

## Validation

Use the project scripts (placeholders today; CI will enforce them):

```bash
node scripts/validate.js
```

See also [`examples/resource.json`](../examples/resource.json) and [`examples/collection.json`](../examples/collection.json).

---

## Design principles

1. **Metadata first** — describe works; do not assume binaries live in this repo.
2. **Licence explicit** — every resource records licence and redistributability.
3. **Stable IDs** — `id` values are permanent once published; prefer improving records over renumbering.
4. **Vendor-neutral** — no Flowtelic-specific required fields.
5. **Machine and human friendly** — strict enough for automation, clear enough for contributors.
