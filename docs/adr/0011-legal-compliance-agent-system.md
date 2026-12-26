# Legal compliance as a tracked, agent-assisted system

> **Amended (2026-12-26):** Published Turkish translations of the Privacy Policy, Terms
> of Service and Cookie Policy alongside a `/legal/` index and two-language audit checks.

Interis collects real personal data (accounts, emails, sessions with IP/user-agent,
private diary notes, avatars, push subscriptions, reports and moderation records), uses
several third-party processors, and has a Turkish operator serving English- and
Turkish-language readers. The site had no published privacy policy, KVKK notice, terms, cookie policy or
mechanism keeping those documents aligned with code changes. Legal text written once
by hand drifts silently as features land, and a solo maintainer cannot monitor every
data-touching change from memory.

## Decision

Treat legal compliance as a versioned, code-adjacent system rather than a static
document:

- **Published documents are code data.** Privacy Policy, Terms of Service and Cookie
  Policy are published in both English (`privacy`, `terms`, `cookies`) and Turkish
  (`privacy-tr`, `terms-tr`, `cookies-tr`) plus the Turkish KVKK Aydınlatma Metni
  (`kvkk`) in `apps/web/src/features/legal/documents/`, share a typed structure and
  render through `LegalDocumentPage` at `/legal/*`. Controller identity and localized
  descriptors live in `controller.ts`. The `/legal/` index lists both language groups,
  the footer links every document, every document cross-links all others and signup
  shows `LegalConsentNotice` with locale-aware Terms/Privacy links plus KVKK.
- **A tracked compliance register is the source of truth.** `docs/legal/compliance-register.md`
  records the data inventory derived from Drizzle entities, purposes, KVKK/GDPR legal
  bases, processors and transfers, retention, storage, rights tooling, security
  controls and known gaps. `docs/legal/processors.json` maps processors to API env keys,
  and `docs/legal/storage-inventory.json` lists every cookie/browser-storage key and
  file. Open decisions live in `docs/legal/open-questions.md`; request/breach procedures
  live in `docs/legal/runbook-data-requests.md`.
- **Agent skills drive the work.** Mirrored skills in `.claude/skills` and
  `.agents/skills`: `legal-audit` (full audit), `legal-review` (focused diff/feature
  privacy review + required doc updates) and `legal-draft` (edit legal documents from
  verified facts without inventing promises).
- **Deterministic guards enforce the mechanics.** `tools/legal-audit.ts`
  (`pnpm audit:legal`, included in `pnpm audit:repo` and the CI `tooling` job) checks
  all seven required documents with their expected languages and cross-links, `/legal/`
  index grouping, routes + generated route tree, footer and locale-aware signup links,
  placeholder markers, localized controller descriptors, processor/env-key parity,
  processor mentions in the register/both privacy policies/KVKK notice, storage
  inventory vs scanned web storage usage and disclosure in both cookie policies, and
  required register sections. Its unit tests run under `bun test tools`.
- **Baseline:** KVKK (Türkiye) + GDPR-aware, published in plain English and Turkish
  (Privacy, Terms and Cookies in both languages; Turkish KVKK notice); controller is
  Görkem Karyol, individual developer, contact `me@gorkemkaryol.dev`. No
  analytics/tracking; only essential auth cookies and browser-local preferences. Any
  future optional tracking requires consent, policy and inventory updates.
- **Honesty over completeness:** known gaps (legal review, postal address, provider
  DPA/SCC confirmation, retention cleanup jobs, age gate, full export, acceptance
  evidence) are tracked as open questions rather than hidden in legalese. The system
  explicitly states the documents are engineering drafts, not legal advice.

## Consequences

- Adding personal data, a processor/env key, a cookie/storage key or a user-rights
  change now has explicit file updates and a failing guard until documented.
- Every legal doc update costs a small amount of maintenance (version/effective date,
  register change log, open questions), paid at the same time as the feature.
- CI runs `audit:legal` for any change touching `apps/web` or `docs/legal/` and fails on
  drift; the guard is read-only and dependency-free like the other repo audits.
- Users get transparent, product-specific policies in both English and Turkish, linked
  from the footer and signup, instead of generic templates.
- Legal review by a qualified Turkish lawyer is still required before relying on the
  documents and Turkish translations as final; the open-questions list is the handoff
  for that review.

## Alternatives considered

- **Hand-written static legal pages:** fastest at first, but drift as soon as schema or
  providers change and leave no repeatable review/check step.
- **Third-party policy generator:** generic text that contradicts this codebase (no
  analytics, no email, public API, private notes) and produces no ongoing dev workflow.
- **Full legal-compliance automation:** not possible or desirable for a solo project;
  the system automates drift detection, checks and drafting support while keeping human
  and lawyer decisions explicit.
