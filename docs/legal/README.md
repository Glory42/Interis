# Legal & compliance system

Interis is maintained by a solo developer, so privacy and legal upkeep has to be
part of the development workflow rather than a one-off PDF. This folder is the
tracked source of truth for the legal side of the project, and the repo skills
and `audit:legal` guard keep it aligned with the code.

> **Not legal advice.** These documents and registers are engineering-maintained
> drafts written to be accurate and transparent. They are not a substitute for
> advice from a Turkish lawyer qualified in KVKK (and, if needed, EU/UK GDPR).
> Review the items in [`open-questions.md`](open-questions.md) before treating
> the site as fully compliant.

## Baseline

- **Controller:** Görkem Karyol, individual developer operating Interis, Türkiye.
  Contact: `me@gorkemkaryol.dev`.
- **Baseline:** Turkish KVKK (6698) + GDPR-aware, with English published
  policies, Turkish translations of the Privacy Policy, Terms of Service and
  Cookie Policy, and a Turkish KVKK aydınlatma metni.
- **Audience:** the site and app interface can be used in English or Turkish;
  English policies live at `/legal/{privacy,terms,cookies}`, their Turkish
  translations at `/legal/{privacy,terms,cookies}-tr`, and the KVKK notice at
  `/legal/kvkk`. The legal index at `/legal/` lists both language groups and
  every document cross-links all others.
- **No optional tracking:** only essential auth cookies and browser-local
  preferences. If analytics, ads, trackers or optional cookies are added, the
  cookie policy, storage inventory and consent flow must be updated in the same
  change.

## Sources of truth

| What | Where |
| --- | --- |
| Controller identity shown in legal docs | `apps/web/src/features/legal/controller.ts` |
| Published legal documents (content + metadata) | `apps/web/src/features/legal/documents/` |
| Document registry (IDs, paths, routes) | `apps/web/src/features/legal/registry.ts` |
| Legal pages | `apps/web/src/routes/legal/` + `apps/web/src/features/legal/components/` |
| Living compliance register (data inventory, purposes, bases, retention, gaps) | [`compliance-register.md`](compliance-register.md) |
| Third-party processors + API env keys | [`processors.json`](processors.json) |
| Cookies and browser storage inventory | [`storage-inventory.json`](storage-inventory.json) |
| Decisions and follow-ups for the operator | [`open-questions.md`](open-questions.md) |
| Data subject request + breach runbook | [`runbook-data-requests.md`](runbook-data-requests.md) |
| KVKK application form template | [`templates/kvkk-application-form.md`](templates/kvkk-application-form.md) |

## Agent skills

The repo skills live in `.claude/skills/` and are mirrored to `.agents/skills/`
(`pnpm skills:sync`; `pnpm skills:check` runs in CI):

- **`legal-audit`** — full-tree privacy/KVKK/GDPR audit. Use when asked to audit
  privacy/compliance, before a release, or after a long feature sprint.
- **`legal-review`** — focused pre-PR/feature review for changes that touch
  personal data, cookies/browser storage, third parties, uploads, push, auth,
  moderation or public data. Produces a short risk checklist and required doc
  updates.
- **`legal-draft`** — drafts or updates a legal document from the compliance
  register and codebase facts, keeping EN and TR in sync and updating the
  register/guard artifacts in the same change.

## Commands

```bash
pnpm audit:legal                              # deterministic legal/compliance guard
pnpm --filter @interis/web routes:generate    # after adding/renaming legal routes
pnpm skills:sync                              # mirror .claude/skills -> .agents/skills
pnpm audit:repo                               # runs legal audit with the other repo audits
```

`pnpm audit:legal` is also part of `pnpm audit:repo` and the CI `tooling` job
(`bun test tools` runs the audit's unit tests).

## What `audit:legal` enforces

- All required documents (`privacy`, `kvkk`, `terms`, `cookies`, plus Turkish
  translations `privacy-tr`, `terms-tr`, `cookies-tr`) exist in the web
  registry, have valid metadata (version, effective date, expected language,
  unique section IDs, related links to every other document) and contain the
  controller contact.
- Every legal document has a route file, the route is present in the generated
  route tree, `/legal/` lists all documents, and the footer links to every
  document path.
- Signup shows the `LegalConsentNotice` with locale-aware links to Terms and
  Privacy plus the KVKK notice.
- Published legal content contains no placeholder markers (`TODO`, `TBD`,
  `[insert`, `lorem ipsum`, `placeholder`).
- Every API env key in `apps/api/.env.example` is classified as either an
  internal key or a processor key in `docs/legal/processors.json`, with no stale
  keys; every processor is named in the compliance register, both English and
  Turkish privacy policies and the KVKK notice.
- Every cookie and browser-storage key in `docs/legal/storage-inventory.json`
  is disclosed in both the English and Turkish cookie policies; every file under
  `apps/web/src` (plus `apps/web/index.html`) that touches `localStorage`,
  `sessionStorage`, `document.cookie` or `indexedDB` is recorded in the
  inventory.
- The compliance register contains the required sections and a valid
  `Last reviewed` date.

## Changing personal data handling

When a change adds or alters data collection, storage, recipients, user rights
or cookies:

1. Run `legal-review` (or walk its checklist manually) while the change is fresh.
2. Update the data model/feature as needed, preserving data minimisation,
   retention and owner-only access for private fields.
3. Update the affected legal documents in `apps/web/src/features/legal/documents/`
   (both English and Turkish variants when the fact applies to both) and bump
   each changed document's `version`/`effectiveDate`.
4. Update [`compliance-register.md`](compliance-register.md),
   [`processors.json`](processors.json) or [`storage-inventory.json`](storage-inventory.json)
   as applicable. Add new decisions/gaps to [`open-questions.md`](open-questions.md).
5. Run `pnpm audit:legal`, then `pnpm --filter @interis/web lint` and tests.
6. If the change is material to users, announce it as described in the legal
   documents (site notice or email where appropriate).

## Languages and tone

Published legal copy should be plain, specific and honest about what the code
actually does. Do not promise protections the system does not implement, do not
copy generic clauses that contradict the product, and do not leave unpublished
placeholders in live pages. When something is still a gap, record it in the
register and open questions rather than hiding it in legalese.
