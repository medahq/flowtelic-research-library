# Licensing

This document describes the licensing philosophy of the Flowtelic Research Library: what we accept into the catalogue, how licences are recorded, and when redistribution (mirroring) is allowed.

---

## Two layers of licence

| Layer | What it covers | Licence |
|-------|----------------|---------|
| **Repository** | Metadata, schemas, scripts, documentation, generated indexes | [MIT License](../LICENSE) |
| **Resources** | The academic/educational works themselves | Whatever the rightsholder assigned |

Contributing metadata does **not** change the licence of the underlying work. Catalogue consumers must respect each resource’s own terms.

---

## Acceptable resource licences

Resources should fall into one of these families:

### Creative Commons

Commonly accepted identifiers include:

- `CC0-1.0`
- `CC-BY-4.0` / `CC-BY-3.0`
- `CC-BY-SA-4.0` / `CC-BY-SA-3.0`
- `CC-BY-NC-4.0` *(catalogue allowed; redistribution often restricted—see below)*
- `CC-BY-NC-SA-4.0`
- `CC-BY-ND-4.0` *(catalogue allowed; redistribution/modification limits apply)*

Always record the **exact** version when known, and set `license_url` to the canonical Creative Commons deed or legal code.

### Public domain

- `Public Domain`
- `CC0-1.0` (waived/dedicated)
- Explicit national or institutional public-domain dedications

Evidence should be linked or described in `notes` when the status is not obvious.

### Open Access with clear reuse terms

Open Access labels vary. Accept entries when:

- The version of record (or a permitted author-accepted manuscript) is freely downloadable, **and**
- Reuse/redistribution terms are stated (publisher policy, licence badge, or repository metadata)

If a paper is free to *read* but all rights are reserved with no redistribution rights, you may catalogue it with `redistributable: false` **only** when free download for personal/research use is clearly permitted. When terms are ambiguous, do not add the resource.

### Other open licences

Open licences used for software, data, or educational materials may be acceptable when clearly documented, for example:

- `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause` (typically for software/code resources)
- Open Data Commons licences for datasets
- GNU FDL or similar for educational texts, when accurately recorded

---

## Not acceptable

- Paywalled content
- All-rights-reserved works without a free download pathway
- Leaked, pirated, or circumvention copies
- Materials whose licence cannot be verified
- Uploads that violate the publisher’s or author’s terms

---

## The `redistributable` field

| Value | Meaning |
|-------|---------|
| `true` | The licence **explicitly** permits redistribution of the work (e.g. CC BY, CC BY-SA, CC0, public domain). A mirror *may* be considered. |
| `false` | The work may be linked and described, but must **not** be copied into `mirrors/` or packaged as a redistributed binary by this project. |

**Non-commercial (NC) and NoDerivatives (ND) licences** require careful reading. Many NC licences allow sharing under conditions; this project’s default is:

- Catalogue: allowed if free to access
- `redistributable`: set `true` only when sharing/redistribution is clearly permitted under the exact licence terms you are relying on
- Mirror: require maintainer review; when unsure, keep metadata only

---

## Supported licence identifiers (convention)

Prefer short, conventional SPDX-style or well-known labels:

```text
CC0-1.0
CC-BY-4.0
CC-BY-SA-4.0
CC-BY-NC-4.0
CC-BY-NC-SA-4.0
CC-BY-ND-4.0
Public Domain
MIT
Apache-2.0
ODbL-1.0
```

If no standard short form fits, use a concise plain-language label and put the authoritative URL in `license_url`.

---

## Verification

Contributors should:

1. Inspect the publisher page, PDF licence statement, or repository record.
2. Record `license` and `license_url`.
3. Set `redistributable` conservatively.
4. Update `last_verified` to the verification date.
5. Note edge cases in `notes`.

Automated licence verification (`scripts/verify-licenses.js`) will evolve to flag missing URLs, unknown identifiers, and inconsistent `redistributable` values.

---

## Mirror policy (summary)

**Never mirror copyrighted works** unless the licence explicitly permits redistribution.

Full policy: [`mirrors.md`](mirrors.md).

---

## Project licence for contributions

Unless otherwise stated, contributions to this repository are accepted under the MIT License. Do not contribute metadata you are not entitled to share (e.g. confidential abstracts). Prefer publicly available abstracts and descriptions.
