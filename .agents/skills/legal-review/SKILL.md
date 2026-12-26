---
name: legal-review
description: Focused privacy/KVKK/GDPR review of a change, feature or PR in Interis — checks new personal data, cookies/browser storage, third parties, uploads, push, auth, moderation and public exposure, and names the legal docs/register updates required. Use when reviewing a diff/PR, before shipping a feature that touches user data, or when the user says "legal review", "/legal-review", "privacy review".
---

# Legal Review — Interis

A lightweight privacy-by-design review for one change or feature. It is faster
than `legal-audit` and should run while the change is fresh, before opening or
merging a PR. It produces a PASS/FAIL checklist with required edits; it is not
legal advice.

## When to run it

Trigger this review whenever the change touches any of:

- Drizzle entities/migrations, user/profile/auth/session tables, new fields on
  existing tables, data export/import, account deletion
- uploads, avatars, R2, share cards, link previews, public API or profile visibility
- cookies, `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`,
  service worker caches, analytics/tracking scripts, new client packages that
  phone home
- push notifications, notification inbox, email or any new outbound message
- reports/moderation/admin audit/suspension data
- new env keys, external services, APIs, webhooks, error tracking or hosting
- signup/login/consent copy or legal pages

If nothing in the diff touches personal data or external services, say so and
skip the deep checklist with a one-line reason.

## Checklist

### Collection and purpose

- [ ] Is the new data necessary for the feature (data minimisation)? Could it
      be derived, stored locally, or omitted?
- [ ] Is the purpose specific and clear to the user, with no hidden reuse?
- [ ] If the field is optional/free-text, could it hold special-category data
      or another person's data? Is that addressed (guidance, visibility,
      moderation)?
- [ ] If the change makes more data public (profile, public API, link previews,
      search indexing), is that intentional and disclosed?

### Legal basis and consent

- [ ] Is the processing covered by contract, legitimate interest, legal
      obligation or consent — and is that recorded in the compliance register?
- [ ] If consent-based (push, optional tracking), is it opt-in, unbundled,
      as easy to withdraw as to give, and not pre-ticked?
- [ ] Does signup still show `LegalConsentNotice`, and does any new consent
      copy avoid dark patterns?

### Storage, retention and deletion

- [ ] Does every new user-owned row have an FK index and a deletion path
      (`onDelete: "cascade"` or explicit cleanup in account deletion)?
- [ ] Are uploads/objects/caches/logs cleaned up on account deletion or replace?
- [ ] Is a retention period defined for the new data? If not, add a retention
      row and an open question / follow-up.
- [ ] Are private fields excluded from public feeds, profiles, public API,
      exports to other users and admin listings where they should be?

### Security

- [ ] New endpoints/changes keep `requireAuth`/trusted-origin/auth rules intact.
- [ ] No secrets, tokens, hashes, IP addresses or private notes leak into logs,
      error messages, analytics, public responses or tests fixtures.
- [ ] File uploads enforce type/size/ownership and use the existing signed R2 flow.
- [ ] Rate limits / input validation / authorization still cover the new surface.

### Processors, cookies and docs

Use this mapping to make sure the right source-of-truth files change together:

| Change | Required updates |
| --- | --- |
| New personal data field/category or processing purpose | `docs/legal/compliance-register.md` (Data inventory + Legal bases + Retention), published English and Turkish Privacy Policies + KVKK notice (`apps/web/src/features/legal/documents/{privacy,privacy-tr,kvkk}.ts`), bump both versions/effective dates, open questions if new gap |
| New third-party service / API / env key | `docs/legal/processors.json` (processor/envKeys or internalEnvKeys), register Processors + International transfers, processor mention in both English/Turkish Privacy Policies + KVKK notice; describe data/location honestly |
| New cookie or browser storage key/file | `docs/legal/storage-inventory.json`, English and Turkish Cookie Policies (`cookies.ts`, `cookies-tr.ts`) with purpose + lifetime, consent mechanism if not strictly necessary |
| New user right / deletion/export flow | Register Data subject rights + runbook if the procedure changes; update legal docs where user-facing |
| New legal document, translation variant or route | `registry.ts`, `types.ts`, `documents/` (plus `*-tr.ts` translations), `routes/legal/`, `/legal/` index + footer labels, locale-aware `LegalConsentNotice` if relevant, `routes:generate`, related links in every other doc, audit guard/tests |
| Controller/contact change | `apps/web/src/features/legal/controller.ts` (shared identifiers + English/Turkish descriptors), register, all English and Turkish legal docs, `docs/legal/README.md` |

- [ ] Every applicable row above is satisfied in the same PR.
- [ ] `pnpm audit:legal` passes and `apps/web` tests/lint pass if pages changed.
- [ ] If a fact cannot be established in code (provider DPA, address, legal
      basis decision), it is added to `docs/legal/open-questions.md` rather than
      invented.

## Output format

Report:

1. **Scope reviewed** — files/feature and what personal-data surface it touches.
2. **Findings** — grouped as Blocking / Should fix / Note, each with file path,
   why it matters (KVKK/GDPR angle) and the required change.
3. **Required doc updates** — checklist of register/processors/storage/legal
   docs/open questions touched or still missing.
4. **Verification** — `pnpm audit:legal` result, relevant tests/lint, and
   anything you could not verify.

End with a clear **PASS** (no blocking findings), **PASS WITH NOTES** or **FAIL**
so a PR reviewer can copy the result into the PR body. Never claim legal
compliance — only that the engineering checklist and disclosures are consistent.
