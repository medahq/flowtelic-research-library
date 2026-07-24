# Collections

Collections are curated **learning paths**: ordered sequences of catalogue resources designed around a goal, audience, and difficulty level.

They are not dumps of every item in a category. A good collection has one job—for example, “foundations of psychology for newcomers”—and selects materials deliberately.

---

## Example

**Learning Psychology** might contain:

- 25 papers  
- 2 books  
- 3 videos  

…referenced in a specific order, with roles such as `primer`, `core`, `deep-dive`, or `optional`.

---

## Location and format

```text
collections/<category>/<collection-id>.json
```

Each file is a single JSON object validating against [`schema/collection.schema.json`](../schema/collection.schema.json).

Required fields:

| Field | Description |
|-------|-------------|
| `id` | Stable unique collection identifier |
| `title` | Human-readable name |
| `description` | Learning outcomes and scope |
| `difficulty` | `introductory` \| `intermediate` \| `advanced` \| `expert` |
| `estimated_hours` | Rough completion time |
| `prerequisites` | Array of expected prior knowledge (may be empty) |
| `resources` | Ordered array of `{ id, role, notes? }` referencing catalogue entries |

See [`examples/collection.json`](../examples/collection.json).

---

## Design guidelines

1. **One audience, one goal** — Avoid mega-collections that try to cover an entire discipline.
2. **Order matters** — List resources in the recommended study sequence.
3. **Reference, don’t copy** — Point to catalogue `id`s; keep full metadata in `catalogue/`.
4. **Honest estimates** — `estimated_hours` should reflect a motivated learner, not marketing.
5. **Prerequisites explicit** — State what someone should already know.
6. **Prefer existing resources** — Add missing catalogue entries in the same PR when needed.

---

## Roles

| Role | Meaning |
|------|---------|
| `primer` | Orientation before core material |
| `core` | Essential to the path |
| `optional` | Enrichment; skippable |
| `deep-dive` | Advanced follow-on |
| `exercise` | Practice or applied work |
| `reference` | Keep for lookup, not linear reading |

---

## Empty category folders

Category directories under `collections/` may exist before any collection files are added. A `.gitkeep` placeholder keeps the folder in git until the first real collection arrives.

---

## Validation expectations

Future CI will verify that:

- Collection JSON matches the schema
- Every `resources[].id` exists in the catalogue
- Collection `id`s are unique
- Category folders align with documented subjects

Until those checks are fully implemented, contributors should verify references manually.
