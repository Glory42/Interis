---
name: legal-audit
description: Privacy, KVKK and GDPR compliance audit of Interis — data inventory drift, legal pages, cookies/browser storage, processors, consent, retention and user-rights tooling. Use when the user says "legal audit", "privacy audit", "KVKK check", "compliance audit", "/legal-audit", before a release, or after a feature that collects personal data.
---

# Legal Audit — Interis

A structured privacy/compliance audit across backend, frontend, legal documents
and the tracked compliance register. Reports findings grouped by severity; does
not edit files unless the user asks. This is an engineering audit, **not legal
advice** — anything requiring a lawyer goes to `docs/legal/open-questions.md`.

## Scope

Default: full `apps/api/src`, `apps/web/src`, `docs/legal/`, `apps/web/src/features/legal/`
and the legal-facing routes. If the user scopes it ("just uploads", "just the
new push feature"), honour that.

Delegate tree-wide search legwork to a subagent when your harness provides one
(Claude Code: the `Explore` agent). Otherwise search directly with `grep`/`glob`.

## 1. Mechanical checks first

Run from the repo root and capture output verbatim:

```bash
pnpm audit:legal
bun test tools
pnpm --filter @interis/web routes:generate   # only if legal routes changed
pnpm audit:repo
```

`pnpm audit:legal` checks document metadata/routes/footer/signup notice,
placeholder markers, processor/env-key classification, storage inventory vs
actual web storage usage, and required register sections. It does not check
whether the prose is accurate — the sections below do.

## Audit areas

### 1. Data inventory and entity drift

Read `docs/legal/compliance-register.md` and
`docs/legal/storage-inventory.json`. Compare with:

- `apps/api/src/infrastructure/database/entities.ts` and every
  `apps/api/src/modules/**/*.entity.ts`.
- New columns/tables since the register's last review, especially anything
  identifying or sensitive: email, name, IP, user-agent, location, bio, avatar,
  logs, reports, audit records, push keys, notifications, exports.
- Deletion paths: new user-owned FKs must have `onDelete: "cascade"` or an
  explicit deletion step in `AuthService.deleteAccount` / `UploadsService`.
- New caches/logs/trackers that store or emit personal data.

Flag any data not in the register's `## Data inventory` or retention table.

### 2. Legal bases, purposes and consent

For every processing activity check the register's `## Legal bases` table and
the published Privacy Policy / KVKK notice:

- Is the purpose specific and minimised?
- Is the basis correct (contract, legitimate interest, legal obligation,
  consent)? Push/optional processing must be consent-based and withdrawable.
- Are there dark patterns or pre-ticked opt-ins? Signup must show
  `LegalConsentNotice`; push must remain opt-in.
- No sale of data, advertising, tracking, AI training or automated decisions
  unless explicitly added, disclosed and (where required) consented.

### 3. Processors, env keys and international transfers

Cross-check `docs/legal/processors.json` against:

- `apps/api/.env.example` keys (external keys must belong to a processor;
  internal keys in `internalEnvKeys`).
- Outbound calls/infrastructure: `infrastructure/r2`, `infrastructure/push`,
  `infrastructure/tmdb`, hosting config in `DEPLOYMENT.md`.
- Each processor must be named in the compliance register, Privacy Policy and
  KVKK notice, with data, role and location. Transfers outside Türkiye/EEA must
  be described honestly; unresolved DPA/SCC questions go to open questions.

### 4. Cookies, browser storage and tracking

Scan `apps/web/src` and `apps/web/index.html` for `localStorage`,
`sessionStorage`, `document.cookie`, `indexedDB`, `navigator.serviceWorker`,
analytics/tracker packages and third-party scripts. Verify:

- Every key/file is in `docs/legal/storage-inventory.json` and disclosed in the
  Cookie Policy with purpose and lifetime.
- Auth cookies remain httpOnly/Secure in production, names match defaults/env.
- PWA/service-worker cache still excludes `/api/*`.
- No optional/analytics cookie exists without a consent mechanism + policy +
  inventory update.

### 5. Published legal documents

Read `apps/web/src/features/legal/controller.ts`, `registry.ts` and
`documents/*.ts`, plus `docs/legal/README.md` and `open-questions.md`.

- Controller name/contact/effective dates match the register.
- All four required documents exist (`privacy`, `kvkk`, `terms`, `cookies`),
  each has all 3 related links, valid version/effective date, no placeholder
  markers and no generic promises contradicted by the code.
- English Privacy Policy + Turkish KVKK notice cover the same facts (purposes,
  processors, transfers, retention, rights, children, security).
- KVKK notice includes veri sorumlusu, veri kategorileri, amaçlar, hukuki
  sebepler, aktarım/yurt dışı aktarım, saklama, m.11 hakları, başvuru yöntemi.
- Terms cover eligibility, accounts, user content licence, acceptable use,
  public API, moderation, copyright, availability, liability limits (saving
  mandatory consumer rights), changes, governing law and contact.
- Cookie Policy lists every cookie/storage key and states there is no
  analytics/ad tracking (or describes consent if that changed).

### 6. User rights and security tooling

Check that users can still:

- access/rectify data in Settings, export diary CSV (`modules/data-transfer`),
  delete the account (`AuthService.deleteAccount` + `UploadsService`), revoke
  sessions (`modules/auth`), withdraw push consent in push settings;
- learn how to make a full request and how long a response takes
  (`docs/legal/runbook-data-requests.md`, response templates).

Check security controls that support the policies: argon2id hashes, httpOnly
cookies, rate limits, crawler blocking, private notes owner-only, upload URL
ownership, admin audit log, no secrets in logs.

### 7. Open questions and gaps

Every unresolved compliance gap you find must be added to
`docs/legal/open-questions.md` (owner/lawyer decision) or fixed in code/docs if
it is an engineering gap. Do not invent legal approvals, DPA signatures or
addresses.

## Report format

Group findings by severity:

**Critical** — live legal/security exposure or false statement in published
policy (e.g. undisclosed processor, tracking without consent, personal data not
covered by deletion cascade, broken auth cookie protection, missing route page)

**Warning** — drift or incomplete transparency that will become a problem
(e.g. data field missing from register, retention not defined, processor not
named in KVKK notice, missing open-question item, stale storage entry)

**Info** — polish and follow-ups (wording inconsistencies, new open question,
tests worth adding)

Include exact file paths, what the code/doc currently says, what should change,
and which artifacts must be updated (register, `processors.json`,
`storage-inventory.json`, `documents/*.ts`, open questions). State clearly
which checks passed (`pnpm audit:legal`, routes, tests). End with the open
questions that need a human/lawyer decision.
