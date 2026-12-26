---
name: legal-draft
description: Draft or update Interis legal documents — Privacy Policy, KVKK aydınlatma metni, Terms of Service, Cookie Policy — from the compliance register and codebase facts, keeping English/Turkish content, routes, register and guard checks in sync. Use when the user says "update privacy policy", "update terms", "kvkk metni", "cookie policy", "/legal-draft", or when a feature change requires legal copy edits.
---

# Legal Draft — Interis

Edit published legal documents from verified facts, not boilerplate. The
documents are TypeScript data rendered by shared legal pages; they are checked
by `pnpm audit:legal` and should stay consistent with the code and compliance
register.

> Not legal advice. If a question needs a lawyer (transfer basis, address,
> retention law), add it to `docs/legal/open-questions.md` instead of guessing.

## Read first

1. `docs/legal/README.md` — system rules and tone.
2. `docs/legal/compliance-register.md` — data inventory, purposes, bases,
   processors, transfers, retention, rights, gaps.
3. `docs/legal/processors.json` and `docs/legal/storage-inventory.json` — exact
   processor names/env keys and cookie/storage keys.
4. `docs/legal/open-questions.md` — unresolved items that must not be papered over.
5. `apps/web/src/features/legal/controller.ts` (English descriptors plus
   `.tr` Turkish descriptors), `registry.ts` and documents (`privacy.ts`,
   `privacy-tr.ts`, `terms.ts`, `terms-tr.ts`, `cookies.ts`, `cookies-tr.ts`,
   `kvkk.ts`).
6. Actual code for any fact you are about to state: entities, services, routes,
   `auth-cookies.helper.ts`, `r2/client.ts`, `push`, `data-transfer`, `reports`,
   `admin`.

## Document structure rules (enforced by `audit:legal`)

- Registry IDs are exactly `privacy`, `terms`, `cookies` (`language: "en"`),
  `privacy-tr`, `terms-tr`, `cookies-tr` (`language: "tr"`) and `kvkk`
  (`language: "tr"`), each at `/legal/{id}`. The `/legal/` index lists every
  document grouped by language.
- Each document: `title`, `description`, `version` like `1.0`, `effectiveDate`
  `YYYY-MM-DD`, `intro` paragraphs, **at least 5 sections**, every section has a
  unique kebab-case `id`, a `heading`, and paragraphs or bullets.
- Each document must link all **6 other documents** in `related` with a short
  note, including its English/Turkish counterpart and the KVKK notice.
- Every document must include the controller contact email (`LEGAL_CONTROLLER.email`),
  normally by interpolation so it never drifts. Shared identifiers (`name`,
  `email`, `site`) live in `controller.ts`; English documents use
  `LEGAL_CONTROLLER.capacity`/`.jurisdiction`, while Turkish documents use
  `LEGAL_CONTROLLER.tr.capacity`/`.jurisdiction` so no English controller prose
  is injected into Turkish copy.
- No placeholder markers in published content: no `TODO`, `TBD`, `FIXME`,
  `placeholder`, `lorem ipsum`, `[insert ...]`, `[company]` etc. If a value is
  unknown, write what is true (e.g. "provided on request") and track the gap in
  open questions.
- Controller identity lives in `controller.ts`; update its shared identifiers
  and both English/Turkish descriptors there, `docs/legal/README.md`, the
  register and all legal docs together when it changes.

## Content checklist by document

English documents and their Turkish translations must state the same facts.
When facts change, update the affected EN/TR pair together and bump both
documents' versions/effective dates.

### Privacy Policy (EN + TR)

Controller/contact, scope + KVKK cross-link; data categories actually stored;
purposes + legal bases (GDPR Art. 6 / KVKK Art. 5); public profiles and public
API; cookies/browser storage summary linking to `/legal/cookies`; processors
(each named exactly as in `processors.json`); international transfers honestly
described; retention per category; security controls; rights + how to exercise
(access, rectification, export, erasure, restriction/objection, portability,
withdraw consent, complaint) + timelines; children (16+); no automated
decisions/marketing unless true; changes + contact.

### KVKK Aydınlatma Metni (TR)

Natural, clear Turkish covering KVKK Art. 10/11: veri sorumlusu kimliği ve
iletişim; işlenen veri kategorileri; işleme amaçları; hukuki sebepler (m.5/2-c,
f, ç; açık rıza m.5/1 for push etc.); aktarım ve alıcılar (all processor names
in Latin name + Turkish explanation); yurt dışına aktarım (m.9); saklama ve
silme; m.11 hakları listesi; başvuru yöntemi + 30 gün + KVKK Kurulu complaint;
çerezler link; çocuklar; güvenlik/değişiklik/iletişim. Keep facts aligned with
the English Privacy Policy.

### Terms of Service (EN + TR)

Who we are + acceptance of Terms/Privacy/KVKK; eligibility (16+, guardian
permission under 18); account security + deletion; user content ownership +
limited licence to operate the service (host, display, public API, previews);
acceptable use (no abuse/scraping/rate-limit bypass/public-API misuse); public
profiles/API + TMDB attribution; moderation/termination/appeals; copyright
complaints; availability/changes; disclaimers + limitation of liability that
preserve mandatory consumer rights; responsibility for content; changes;
governing law (Türkiye, consumer forum rights preserved if applicable) + contact.

### Cookie Policy (EN + TR)

Explanation of cookies vs local/session storage + PWA cache note; every cookie
in `storage-inventory.json` (name, purpose, flags/duration, `__cf_bm`/
`cf_clearance` when Cloudflare challenges) and every storage key/file with
purpose; state no analytics/ads/tracking and no consent banner while true;
how to clear/block (and that blocking auth cookies prevents login); changes +
contact. Both English and Turkish Cookie Policies must disclose every cookie
and storage key. Any new optional cookie/tracker requires consent flow + policy
update.

## Workflow

1. Edit the matching document file(s): `<doc>.ts` and `<doc>-tr.ts` (or
   `controller.ts` / `registry.ts` for controller or registry changes). Bump
   the changed document's `version` (minor/major) and `effectiveDate` to today
   (use the actual date; the controller's `updated` is the shared baseline you
   may refresh with it).
2. For a new document or translation variant, add `routes/legal/<id>.tsx` using
   `legalRouteOptions("<id>")`, register it in `types.ts` and `registry.ts`
   (including the language group used by `LegalIndexPage` and the footer label
   map), add related links in **every** other document, update
   `LegalConsentNotice` locale-aware links if relevant, and update the
   `audit:legal` guard/tests. Then run
   `pnpm --filter @interis/web routes:generate`.
3. Update `docs/legal/compliance-register.md` (facts + change log entry) and
   `docs/legal/open-questions.md` for gaps/decisions. Update
   `processors.json`/`storage-inventory.json` if processors/storage changed.
4. Stay within frontend lint limits (330 non-blank/non-comment lines per file);
   split content into multiple files only if truly needed, not by shortening
   required disclosures.
5. Verify:
   ```bash
   pnpm audit:legal
   bun test tools
   pnpm --filter @interis/web routes:generate
   pnpm --filter @interis/web lint
   pnpm --filter @interis/web typecheck
   pnpm --filter @interis/web test
   ```
6. Report which documents/versions changed, which facts came from which code
   paths, and which open questions still need the operator/lawyer.
