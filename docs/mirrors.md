# Mirrors

The `mirrors/` directory is reserved for **redistributable copies** of works whose licences explicitly allow redistribution.

It is **not** a general document store. The default for every resource is **metadata only**.

---

## Core rule

> **Never mirror copyrighted works.**  
> Mirrors should **ONLY** contain material whose licence explicitly permits redistribution.  
> Otherwise, store metadata only.

If there is any doubt, do **not** add a mirror.

---

## When mirroring is allowed

All of the following must be true:

1. The catalogue entry has `redistributable: true`.
2. The licence text clearly permits redistribution (e.g. CC BY, CC BY-SA, CC0, public domain).
3. Licence evidence is recorded (`license`, `license_url`, and preferably `notes`).
4. A maintainer has approved inclusion of the binary (open an issue for non-trivial files).
5. The file’s `checksum_sha256` is recorded on the resource when practical.

---

## When mirroring is forbidden

- All-rights-reserved publications
- Paywalled or leak-sourced PDFs
- Ambiguous “free to read” pages without reuse rights
- NC/ND edge cases without maintainer review
- Any work where redistribution would violate publisher or author terms

For these, keep `pdf_url` / `repository` / `homepage` links only.

---

## Directory layout

```text
mirrors/
├── README.md          # this policy (see also docs/mirrors.md)
├── .gitkeep
└── <category>/        # optional; added when mirrors exist
    └── <resource-id>/
        └── <filename>
```

Prefer organising mirrors by catalogue `category` and resource `id`. Keep filenames boring and descriptive.

Large binaries may eventually move to Git LFS or external object storage; until that is documented, discuss storage approach in an issue before adding multi‑MB files.

---

## Relationship to `downloads/`

| Path | Contents |
|------|----------|
| `mirrors/` | Optional redistributable copies of **source works** |
| `downloads/` | **Generated** release artefacts (CSV/JSON exports, ZIP bundles of metadata, search indexes)—**not** raw research PDFs |

Do not place raw academic PDFs in `downloads/`.

---

## Contributor checklist

- [ ] Licence permits redistribution
- [ ] `redistributable` is `true` in catalogue metadata
- [ ] Canonical URLs still present (mirror is a convenience, not a replacement for provenance)
- [ ] Checksum recorded when feasible
- [ ] Issue/PR explains why a mirror is warranted

---

## Removals

If a licence is discovered to be incorrect, or a rightsholder objects with a valid claim:

1. Remove the mirrored file promptly.
2. Correct catalogue metadata (`redistributable`, licence fields, notes).
3. Document the change in the PR and, for releases, in `CHANGELOG.md`.
