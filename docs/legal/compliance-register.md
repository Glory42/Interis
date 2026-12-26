# Compliance register — Interis

Last reviewed: 2026-12-26
Maintained by: Görkem Karyol (`me@gorkemkaryol.dev`)
Baseline: KVKK (Türkiye) + GDPR-aware, English and Turkish policies (Privacy, Terms, Cookies) + Turkish KVKK notice

This register is the engineering source of truth for how Interis handles personal
data. Published user-facing documents are generated from the same facts in
`apps/web/src/features/legal/documents/`. When the code changes, update this
register, the affected documents, and `processors.json` / `storage-inventory.json`
in the same change. See [`README.md`](README.md) for the system overview.

## Data controller

- **Controller:** Görkem Karyol, individual developer operating Interis.
- **Location / jurisdiction:** Republic of Türkiye.
- **Contact for privacy, KVKK and GDPR requests:** `me@gorkemkaryol.dev`.
- **Postal / notification address:** not published; provided on request by email.
  See [`open-questions.md`](open-questions.md) for adding a formal notification
  address.
- **Public service:** `https://interis.gorkemkaryol.dev` (web), `https://api.interis.gorkemkaryol.dev` (API), `https://docs.interis.gorkemkaryol.dev` (API docs).
- **Nature of service:** free, non-commercial social film/TV journal; no ads,
  no selling data, no analytics/tracking, no automated decision-making or
  profiling, no AI model training on user data.

## Data inventory

Personal data categories processed by Interis, derived from the Drizzle entities
(`apps/api/src/infrastructure/database/entities.ts`) and frontend storage.

| Category | Data in the system | Source in code | Notes |
| --- | --- | --- | --- |
| Account identity | `user.id`, `username`, `displayUsername`, `name`, `email`, timestamps | `infrastructure/database/auth.entity.ts` | Email is used as login; username is public |
| Signup attestation | `acceptedTerms: true` required by the signup contract/schema and the signup checkbox ("I am at least 16 years old and accept the Terms of Service") | `packages/contracts/src/auth.ts`, `apps/web/src/features/auth/components/RegisterForm.tsx` | Self-attestation only (no ID/age verification, matching Letterboxd); acceptance version/timestamp is not stored yet — see open questions |
| Authentication secrets | password hash, security question and hashed answer | `auth.entity.ts`, `modules/auth` | argon2id hashes; PBKDF2 legacy verify path re-hashes |
| Sessions | session id, refresh token hash, previous refresh token hash, IP address, user-agent, expiry, revoke/created/updated timestamps | `auth.entity.ts`, `modules/auth/services/session.service.ts` | Refresh rotation + reuse detection; cookies are httpOnly |
| Profile | bio (≤300 chars), location (optional free text ≤100 chars), avatar URL, favourite genres, interface language preference (`locale`: `en` or `tr`, nullable until chosen), theme, top picks, onboarding completion, optional social links (platform handles/URLs validated to http/https) | `apps/api/src/modules/users/users.entity.ts`, `packages/contracts/src/locale.ts`, `packages/core/src/profile-social-catalog.ts` | Bio/location/avatar/top picks/social links shown publicly; language preference is private account setting |
| Uploaded images | avatar image file and public URL | `modules/uploads`, `infrastructure/r2/client.ts` | Stored in Cloudflare R2; deleted on replace/account deletion |
| Diary & reviews | watched date, rating (0.5–10), rewatch, tags, private note (≤1000 chars), review text, spoiler flag, likes | `modules/diary`, `modules/reviews`, `modules/interactions`, `modules/media-interactions` | Private notes are only returned to their owner; diary/reviews can be public |
| Social content | posts, comments, list titles/descriptions/entries/notes, collaborators/invites, watch goals, follows, blocks/mutes, activity records, notification inbox | `modules/posts`, `modules/lists`, `modules/social`, `modules/moderation`, `modules/notifications`, `modules/watch-goals` | Public content is exposed on profiles and the read-only public API |
| Season/episode tracking | season/episode interactions and progress | `modules/tv`, `modules/media-interactions` | Associated with the user account |
| Push notifications | subscription endpoint, `p256dh`/`auth` keys, user-agent, failure count, timestamps, category preferences | `modules/push/push.entity.ts`, `infrastructure/push` | Only when user enables browser push; no marketing push; payload copy uses the recipient's existing `profile.locale` (English fallback) |
| Reports & moderation | reporter id, target type/id, content snapshot, reason, details, status, resolution action/note, resolver id | `modules/reports/reports.entity.ts` | Snapshots can outlive deleted content |
| Admin audit & suspensions | actor id/username, action, target type/id/label, reason, timestamps; suspension reason/dates/by | `modules/admin/admin-audit-log.entity.ts`, `users.entity.ts` | Actor username is kept if an admin account is deleted |
| Technical/security | rate-limit counters (in-memory), request logs and error metadata at Render/Cloudflare, IP address | `commons/middlewares/rateLimiters.ts`, `commons/utils/logger.ts` | Logger redacts authorization/cookie headers; provider logs may contain IP/UA |
| Communications | emails/messages sent for support, privacy or security | `me@gorkemkaryol.dev` mailbox | Do not store request details in the repo |

Not collected today: precise location/GPS (only the optional profile text),
account phone number, payment data, contacts/address book, analytics
identifiers, advertising IDs, biometric data. Social links are optional and
public; if a user adds a WhatsApp link it may include a phone number. Free-text
fields could accidentally contain special-category data; the policies tell
users not to submit it and moderation can remove it.

## Legal bases

| Processing purpose | KVKK basis | GDPR basis |
| --- | --- | --- |
| Account creation, login, diary/reviews/lists/social/feed/notifications/public profile | Art. 5(2)(c) — contract performance | Art. 6(1)(b) — contract |
| Browser push notifications (optional) | Art. 5(1) — explicit consent (can withdraw in settings/browser) | Art. 6(1)(a) — consent |
| Session security, token-reuse detection, rate limiting, abuse prevention, admin audit | Art. 5(2)(f) — legitimate interest; contract where necessary | Art. 6(1)(f) — legitimate interests |
| Reports/moderation and establishing/defending legal claims | Art. 5(2)(f) — legitimate interest | Art. 6(1)(f) — legitimate interests |
| Responding to lawful requests / mandatory records | Art. 5(2)(ç) — legal obligation | Art. 6(1)(c) — legal obligation |
| Support and privacy requests | Art. 5(2)(c)/(f) | Art. 6(1)(b)/(f) |

No special-category data (KVKK Art. 6 / GDPR Art. 9) is intentionally processed.
No marketing, profiling or automated decision-making is performed.

## Processors and recipients

Machine-readable manifest: [`processors.json`](processors.json). Every processor
is named in the published English Privacy Policy, Turkish Gizlilik Politikası
and KVKK notice. `audit:legal` verifies
that every external env key in `apps/api/.env.example` is assigned to a
processor or to the internal allowlist, and that no stale keys remain.

| Processor | Role | Data | Location |
| --- | --- | --- | --- |
| Neon | Managed PostgreSQL database | All stored application data | United States (project region to confirm) |
| Render | API hosting | API request/response data, IP and request logs | United States (service region to confirm) |
| Cloudflare | Web/docs hosting, CDN/edge security, R2 avatar storage | HTTP metadata, edge logs, avatar images | Global edge; R2 bucket location to confirm |
| TMDB | Film/TV metadata and images | Search queries, title/person IDs, watch-region code and requested content language code; no account IDs | United States |
| Web Push services | Browser push delivery | Subscription endpoint/keys, encrypted notification payload | Browser-vendor dependent |

No data is sold, shared with ad networks, or disclosed to other third parties
except where required by law or to protect the service and its users. Future
changes such as email delivery, analytics, error tracking or a new storage
provider must add a processor entry, register row, legal-doc mention and env-key
mapping before merge.

## International transfers

Neon, Render, Cloudflare and TMDB operate infrastructure outside Türkiye
(typically the United States), and browser push services vary by vendor. The
published documents state that transfers may occur outside the user's country
and that we rely on provider data-processing terms and, where applicable,
standard contractual clauses; for KVKK, we aim to use the safeguards required by
Article 9. **Action:** confirm each provider's DPA/SCC terms and actual regions,
record them here, and review the KVKK transfer mechanism with a Turkish lawyer.
See [`open-questions.md`](open-questions.md).

## Retention

| Data | Current behaviour / retention | Gap or follow-up |
| --- | --- | --- |
| Account, profile, content, social data | Kept while the account exists; account deletion cascades through FK `onDelete: "cascade"` across user-owned tables | Confirm every table has a cascade path; deletion test exists in API integration suite |
| Uploaded avatars | Deleted from R2 on replace and on account deletion (`UploadsService`) | Best-effort replaced-file deletion can leave orphans on failure; add cleanup if it recurs |
| Sessions | Access 15 min, refresh 30 days by default (env-configurable); revoked on sign-out/deletion. Expired or revoked sessions older than 7 days are pruned on login (`SessionService.createSession` → `AuthSessionsRepository.deleteExpiredOrRevokedBefore`, best-effort so it never blocks login) | Table stays bounded without a separate cron; verify the cleanup stays wired if login flow changes |
| Push subscriptions | Deleted on account deletion / unsubscribe; gone endpoints (404/410) are deleted on delivery; subscriptions are dropped after 5 consecutive delivery failures (`MAX_DELIVERY_FAILURES`); max 10 newest per user (`pruneBeyond`) | Kept while valid until unsubscribe/account deletion; there is no inactivity timeout while valid, but dead endpoints clean up on delivery |
| Reports, snapshots, moderation notes, admin audit log | Kept indefinitely today; admin audit keeps actor username after account deletion | Define retention periods and anonymisation/cleanup; document legal-claim basis |
| Provider backups/logs | Per Neon/Render/Cloudflare retention; not controlled by app code | Record actual backup windows and restoration/deletion limitations |
| Support/privacy correspondence | Kept in the operator mailbox as long as needed | Move older threads out of mailbox into a documented log if volume grows |

## Cookies and local storage

Machine-readable inventory: [`storage-inventory.json`](storage-inventory.json).
`audit:legal` scans `apps/web/src` and `apps/web/index.html` for
`localStorage`/`sessionStorage`/`document.cookie`/`indexedDB`; any new file or key
must be added to the inventory and disclosed in the Cookie Policy.

- **Cookies:** essential auth cookies set by the API (`interis_access_token`,
  `interis_refresh_token`, httpOnly, Secure in production, default names can be
  overridden by env) plus Cloudflare edge security cookies (`__cf_bm`,
  `cf_clearance`) when its managed challenge runs.
- **Browser storage:** theme state (`tic-theme-id`, secret-theme flags), interface
  language preference (`interis:locale`), feed goal/recap banners per user+year,
  review drafts, watch region, recent searches, recap sound preference, and
  onboarding taste draft (sessionStorage).
- **PWA cache:** the service worker caches only the app shell and static assets,
  never `/api/*` responses (Workbox config in `apps/web/vite.config.ts`).
- **No analytics/advertising/third-party trackers** and no consent banner is
  needed while that remains true. Adding any optional cookie/storage/tracker
  requires a consent mechanism + policy update + inventory update.

## Data subject rights

| Right | How it is provided today |
| --- | --- |
| Access / information | Profile/settings pages; full copy via email request; diary export CSV in Settings → Your data (diary entries, reviews, notes, tags, ratings — not the whole account) |
| Rectification | Settings for username, email, profile, bio, location, avatar, social links, theme, genres, password, security question |
| Erasure | Settings → Account deletion (requires password); deletes account, cascades content, revokes sessions, deletes R2 uploads; limited moderation/audit records may remain |
| Portability | Diary CSV export (Settings → Your data); broader export on email request |
| Restriction / objection | Email request; some processing (auth, security) is necessary to provide the service |
| Withdraw consent | Disable push notifications in settings and/or revoke browser notification permission |
| Complaints | Reply to the operator first; complain to KVKK (Türkiye) or the local EU/EEA supervisory authority |
| Response timelines | 30 days under KVKK Art. 13; one month under GDPR Art. 12 (extendable by two months for complex requests) |

Runbook, identity verification, response templates and breach steps live in
[`runbook-data-requests.md`](runbook-data-requests.md). The KVKK application form
template is in [`templates/kvkk-application-form.md`](templates/kvkk-application-form.md).

## Security measures

- HTTPS/TLS terminates at Cloudflare/Render; CORS and trusted-origin checks on
  mutating cookie requests; Bearer token transport for native clients.
- argon2id password/security-answer hashing; hashed refresh tokens; token reuse
  detection; session revocation; httpOnly/Secure cookies.
- Rate limits on auth, API, mutations and admin re-authentication; crawler
  blocking via `blockCrawlers`; public API is read-only and rate-limited.
- Private notes are selected only for their owner; logger redacts cookie and
  authorization headers; admin actions are written to the audit log.
- Uploads use signed R2 URLs with per-user paths; upload type is limited to
  avatars and ownership is checked on confirm.
- No staff beyond the operator; admin access is through the admin account and
  all admin writes are audited.

## Known gaps and open questions

Technical and legal follow-ups are tracked in [`open-questions.md`](open-questions.md)
so the register stays factual. Summary:

1. Formal Turkish legal review of the policies (English and Turkish translations), KVKK notice and Terms.
2. Add a KVKK notification/postal address (or confirm email-only is acceptable).
3. Confirm vendor DPAs/SCCs and actual hosting regions; document KVKK Art. 9 basis.
4. Define and implement retention/cleanup for old reports/moderation records
   and audit entries; record provider backup windows. (Session and push
   subscription cleanup are implemented and verified — see the retention table.)
5. Age eligibility is 16+ in Terms with a required self-attestation checkbox
   (client + API `acceptedTerms: true`), matching Letterboxd; there is no ID or
   age gate beyond that by design.
6. Automated full-account data export is not implemented (CSV covers diary data
   only; full requests are handled manually).
7. Keep a record of Terms/Privacy version accepted at signup if evidence of
   acceptance is needed (the checkbox is required client- and API-side, but the
   accepted version/timestamp is not persisted yet).
8. Cloudflare edge cookies: normal and non-JS challenge responses showed no
   Set-Cookie during a 2026-12-22 check; `__cf_bm`/`cf_clearance` remain
   described as conditional challenge cookies. Verify in browser DevTools after
   a real challenge if exact names matter.
9. Revisit public-by-default profile visibility if account-level privacy
   controls are added.

## Change log

- **2026-12-22 — v1.0:** Initial compliance register, processors/storage
  inventories, published Privacy Policy, KVKK Aydınlatma Metni, Terms of Service
  and Cookie Policy; added agent skills and `audit:legal` guard.
- **2026-12-22 — v1.0.1:** Added the required 16+/Terms acceptance checkbox to
  signup (client + API contract `acceptedTerms: true`, self-attestation only);
  verified expired-session pruning (7-day retention on login) and push
  subscription pruning (404/410, 5 failures, max 10 per user) in code; softened
  Cloudflare edge-cookie wording in Cookie Policy v1.1 to "may be set" after a
  header check showed no Set-Cookie on plain requests.
- **2026-12-22 — v1.0.2:** Added optional public profile social links
  (`profile.socials`, handles/URLs validated to http/https) to the data
  inventory and published Privacy Policy / KVKK notice (both v1.1); they are
  user-provided and shown on the public profile like bio/location. An optional
  WhatsApp link may include a phone number; free-text fields still should not be
  used for other special-category data.
- **2026-12-25 — v1.0.3:** Added nullable `profile.locale` language preference
  (`en`/`tr`) to the data inventory and published Privacy Policy / KVKK notice
  (both v1.2); TMDB now also receives the requested content language code. No
  new processor, retention change or storage key in this step.
- **2026-12-25 — v1.0.4:** Added browser storage key `interis:locale` for the
  interface language preference (`en`/`tr`), used by the web runtime and the
  inline page-head bootstrap script; disclosed in Cookie Policy v1.2. No new
  processor or retention change.
- **2026-12-26 — v1.0.5:** Push notification payload copy now reads the
  recipient's existing `profile.locale` preference (`en`/`tr`, English
  fallback); public share meta and cards accept explicit `?locale=tr` URLs
  cached separately from English. No new personal-data category, processor,
  storage key or retention change.
- **2026-12-26 — v1.0.6:** Published Turkish translations of the Privacy
  Policy (`privacy-tr` v1.0), Terms of Service (`terms-tr` v1.0) and Cookie
  Policy (`cookies-tr` v1.0) at `/legal/{privacy,terms,cookies}-tr`, listed on
  the `/legal/` index and linked from the footer; every legal document now
  cross-links all English/Turkish variants and the KVKK notice. Bumped English
  Privacy/Cookies to v1.3, Terms to v1.1 and KVKK to v1.3 (related translation
  links), with matching effective date 2026-12-26. Engineering-maintained
  translations, not lawyer-reviewed; tracked in `open-questions.md`. No new
  personal-data category, processor, storage key or retention change.
