# Open legal / compliance questions

These are the decisions and follow-ups that need the operator or a qualified
lawyer. They are intentionally tracked outside the published legal copy so the
register stays factual. Tick items off and update the register/documents when
resolved.

Last reviewed: 2026-12-26

## Priority for a free, non-commercial side project

This list is a risk register, **not a launch checklist**. Interis is currently a
free hobby project on the operator's own subdomain, with no sales, ads, payments
or analytics. Not selling removes consumer/e-commerce/payment obligations, but
KVKK/GDPR still apply to real personal data (accounts, emails, IPs, content,
push subscriptions) because the site is publicly reachable.

**Keep doing now (low effort, already implemented):**

- Keep the Privacy Policy, KVKK Aydınlatma Metni, Cookie Policy and Terms
  published in English and Turkish (Privacy/Terms/Cookies), linked from the
  footer and `/legal/` index, and shown at signup with the required
  "I am at least 16 years old and accept the Terms of Service" checkbox.
- Keep `me@gorkemkaryol.dev` reachable and follow
  `runbook-data-requests.md` for requests; users can export their diary and
  delete their account in Settings.
- Keep the site tracker-free (no analytics/ads/third-party pixels), keep HTTPS
  and secret handling intact, and keep private notes owner-only.
- Keep `pnpm audit:legal` / `pnpm audit:agents` in the loop so future features
  do not silently add undisclosed data, processors or storage.

**Cheap follow-ups when touching the area (not blockers):**

- Cloudflare edge cookies: normal and non-JS challenge responses showed no
  Set-Cookie on 2026-12-22; keep `__cf_bm`/`cf_clearance` described as
  conditional challenge cookies and re-check in browser DevTools if exact names
  matter.
- Keep the KVKK notice's address as "provided on request" until you have a
  non-home correspondence address or formal need; do not publish your home
  address just to fill a template line.

**Already handled (kept here for context):**

- Required 16+ / Terms acceptance checkbox at signup (client + API
  `acceptedTerms: true`; self-attestation only, Letterboxd-style).
- Expired/revoked sessions older than 7 days are pruned on login
  (`SessionService.createSession`), so no separate cron is needed.
- Dead push subscriptions are cleaned up on delivery (404/410 or 5 consecutive
  failures, max 10 newest per user).

**Defer until growth, monetization, a legal entity, or an incident/complaint:**

- Paid Turkish lawyer review of the documents.
- Provider DPA/SCC/region paperwork and the KVKK Art. 9 transfer mechanism.
- Formal retention schedules/anonymisation for moderation and audit records.
- Storing Terms/Privacy acceptance versions at signup.
- Account-level profile privacy controls.
- Moving from an individual to a company.

## Before relying on the documents as final

- [ ] **Turkish legal review.** Have a lawyer qualified in KVKK (and EU/UK GDPR
      if serving those users) review `privacy`, `kvkk`, `terms`, `cookies` and
      the published Turkish translations `privacy-tr`, `terms-tr`, `cookies-tr`.
      The current text and translations are engineering-maintained drafts, not
      legal advice.
- [ ] **Notification address.** KVKK aydınlatma metni expects the controller's
      address; the current notice says it is provided on request by email. Add a
      correspondence/tebligat address (or confirm the email-only approach with
      counsel) and update `controller.ts`, the KVKK notice and the register.
- [ ] **Cross-border transfers.** Confirm the actual regions for Neon, Render and
      the R2 bucket, collect each provider's DPA/SCC terms, and decide the KVKK
      Art. 9 transfer mechanism. Record the result in `compliance-register.md`
      and adjust the transfer paragraphs if needed.
- [ ] **Processors list review.** Verify that Neon, Render, Cloudflare, TMDB and
      browser push services are the complete list. Any new external service
      (email delivery, analytics, error tracking, AI API, payments) must be added
      to `processors.json`, the register and the legal documents before merge.

## Retention and deletion

- [x] **Session/token cleanup.** Resolved 2026-12-22: expired or revoked
      sessions older than 7 days are pruned best-effort on login
      (`DEAD_SESSION_RETENTION_MS` in `SessionService.createSession`); no
      separate cron is needed.
- [ ] **Moderation retention.** Reports, content snapshots, resolution notes and
      admin audit entries are kept indefinitely. Define a retention period,
      anonymisation rules and a deletion process for old records while keeping
      enough for abuse prevention and legal claims.
- [ ] **Provider backups.** Document Neon/Render/Cloudflare backup and log
      retention windows and how deleted data ages out of backups; add them to the
      register and, if material, to the privacy policy.
- [x] **Push subscription pruning.** Resolved 2026-12-22: gone endpoints (404/410)
      are deleted on delivery, subscriptions are dropped after 5 consecutive
      failures, and each user keeps at most 10 newest subscriptions (`pruneBeyond`).
      Valid subscriptions have no inactivity timeout and stay until unsubscribe
      or account deletion.
- [ ] **Admin audit usernames.** Decide whether keeping `actor_username` after
      account deletion is necessary and for how long.

## Product and compliance features

- [x] **Age policy.** Resolved 2026-12-22: minimum age is 16 in Terms, matching
      Letterboxd, with a required signup checkbox ("I am at least 16 years old
      and accept the Terms of Service") enforced client-side and by the API
      contract (`acceptedTerms: true`). Self-attestation only — no date-of-birth
      field or ID verification by design.
- [ ] **Terms acceptance evidence.** Signup now requires the checkbox client- and
      API-side (`acceptedTerms: true`), but the accepted Terms/Privacy version
      and timestamp are not stored. If evidence of acceptance matters for
      disputes, store `acceptedTermsVersion` / `acceptedAt` on the account and
      expose it in exports.
- [ ] **Full data export.** Settings → Your data currently exports diary/reviews
      in CSV only. Consider a complete JSON/ZIP export covering profile, lists,
      posts, comments, follows, notifications and reports so access/portability
      requests are self-service.
- [ ] **Deletion completeness.** Re-run the account-deletion integration test
      whenever a new user-owned table is added and verify cascades/data removal
      (including R2 uploads and any new caches).
- [ ] **Cloudflare edge cookies.** Checked 2026-12-22: plain normal and non-JS
      challenge responses returned no Set-Cookie; `__cf_bm`/`cf_clearance` stay
      described as conditional challenge cookies. Verify in browser DevTools
      after a real Managed Challenge if exact names matter.
- [ ] **Profile privacy.** Profiles and public content are public by design and
      exposed through the read-only public API. Decide whether users need an
      account-level private profile or field-level visibility controls; if added,
      update policies, public API docs and tests.
- [ ] **Breach response.** Fill in a concrete incident checklist (who does what,
      where to log incidents, how to notify KVKK/DPA and users) and test it. The
      runbook has the starting steps.
- [ ] **Legal entity change.** If the site moves from an individual to a company,
      update `apps/web/src/features/legal/controller.ts`, the register, the
      documents' effective dates/versions, and the contact details everywhere.

## Language and audience

- [x] **Turkish Terms / privacy / cookies.** Resolved 2026-12-26: published
      Turkish translations at `/legal/privacy-tr`, `/legal/terms-tr` and
      `/legal/cookies-tr`, cross-linked with the English documents and the KVKK
      notice, listed on `/legal/` and in the footer, and covered by
      `audit:legal`. Formal Turkish legal review of the English and translated
      text remains open above.
