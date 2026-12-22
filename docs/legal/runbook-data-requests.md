# Data subject requests and breach runbook

How to handle privacy/KVKK/GDPR requests and suspected personal-data breaches
for Interis. Keep request details out of the repository — the request mailbox
is `me@gorkemkaryol.dev`.

## 1. Intake and identity

1. Requests can arrive by email at `me@gorkemkaryol.dev` with subjects such as
   `Privacy request`, `KVKK Talebi` or `Data deletion`.
2. Reply within 2 working days to acknowledge, using the response templates
   below.
3. Verify identity before disclosing or changing anything:
   - Confirm the request comes from the email address registered to the account,
     or ask the user to send it from that address.
   - Never ask for the password or security answer.
   - For sensitive changes, ask for the username and one non-secret account
     detail (for example approximate signup month) to confirm ownership.
4. Do not put request text, email addresses or exported data into git, issues or
   PRs.

## 2. Routing the request

| Request | Action |
| --- | --- |
| Access / copy / portability | Point to **Settings → Your data** for the diary CSV. For a full copy, gather the data from the database tables for that `userId` (account, profile, diary, reviews, posts, comments, lists, follows, blocks/mutes, watch goals, season/episode progress, interactions, notifications, push subscriptions/preferences, reports submitted by the user) and send JSON/CSV by email or a short-lived link. Do not include other users' private data, password hashes, security answer hashes, refresh token hashes or admin-only audit internals. |
| Rectification | Ask the user to update via Settings, or apply the change after identity verification. Email/username changes follow the normal product rules (uniqueness, password confirmation where applicable). |
| Erasure / deletion | Ask the user to use **Settings → Account deletion** (requires their password; deletes the account, cascaded content, sessions and R2 avatars). If the user cannot sign in, delete the account using the admin deletion flow after verifying identity, then confirm uploads/sessions removal. Explain the limited moderation/audit records that may remain as described in the Privacy Policy. |
| Restriction / objection | Review the request; you can restrict optional processing (for example disable push) immediately. Core processing needed to operate the account may require closing the account instead. Respond with the decision and reasoning. |
| Consent withdrawal | Direct them to notification settings / browser permission settings; confirm no further push notifications are sent. |
| Complaint | Try to resolve directly; tell them they can complain to KVKK (Türkiye) or their local supervisory authority. |

Timelines:

- **KVKK:** respond within **30 days** of receiving the request (Art. 13). Requests
  are free unless a further cost is required (Art. 13 fee tariff).
- **GDPR:** respond within **one month** of receipt; extendable by two further
  months for complex requests, with notice to the user (Art. 12).
- If a request is manifestly unfounded or excessive, document why and respond
  accordingly; if you extend a deadline, tell the user before it expires.

## 3. Responding

Keep replies clear, plain and factual. Confirm what was done and any records
that remain with the reason. Save a minimal log (date, request type, outcome —
no unnecessary personal data) in the operator's own records.

### Templates

**Acknowledge (EN):**

> Hi, thanks for contacting Interis. We have received your privacy request
> ({{type}}). We will verify the request and respond within the time required by
> applicable law (normally one month under GDPR or 30 days under KVKK). If we
> need more information to confirm ownership of the account, we will ask here.
> — Görkem, Interis

**Acknowledge (TR / KVKK):**

> Merhaba, Interis'e ilettiğiniz KVKK talebiniz ({{tür}}) tarafımıza ulaştı.
> Talebinizi doğruladıktan sonra en geç 30 gün içinde yanıtlayacağız. Hesap
> sahipliğini doğrulamak için gerekirse bu adres üzerinden ek bilgi isteyeceğiz.
> Parolanızı veya güvenlik yanıtınızı asla paylaşmayın. — Görkem, Interis

**Completion (EN):**

> Hi, we have completed your {{access / correction / deletion}} request:
> {{what was done}}. {{If applicable: the following moderation/audit records
> remain: ...}}. You can also complain to the Turkish Personal Data Protection
> Authority (KVKK) or your local supervisory authority. — Görkem, Interis

**Completion (TR / KVKK):**

> Merhaba, {{erişim / düzeltme / silme}} talebiniz tamamlandı: {{yapılan işlem}}.
> {{Varsa: Şu moderasyon/denetim kayıtları saklanmaya devam ediyor: ...}}.
> Kişisel Verileri Koruma Kurulu'na şikâyette bulunma hakkınız saklıdır. —
> Görkem, Interis

## 4. Suspected data breach or security incident

Use this when personal data may have been accessed, disclosed, altered or lost
(for example a leaked secret, database exposure, account takeover affecting
other users, or lost backup).

1. **Contain:** revoke exposed credentials/tokens, rotate `JWT_ACCESS_SECRET`,
   rotate R2/TMDB/VAPID keys if exposed, disable affected endpoints, preserve
   evidence (do not delete logs) and check the admin audit log.
2. **Assess:** what data, whose data, how many users, how sensitive, is it
   ongoing, what is the likely risk to people? Write down timestamps and facts.
3. **Fix and verify:** close the vector, confirm with logs/tests, document the
   root cause and add regression coverage.
4. **Notify when required:**
   - **GDPR:** notify the competent supervisory authority within **72 hours** of
     becoming aware where the breach is likely to result in a risk to rights and
     freedoms; notify affected users without undue delay if the risk is high.
   - **KVKK:** notify the Personal Data Protection Board as soon as reasonably
     possible (and affected persons where required); keep an internal record of
     all breaches even when notification is not required.
   - Contact affected users with clear, plain-language steps they should take.
5. **Record:** date discovered, timeline, cause, data/users affected, actions
   taken, notifications made (recipient/authority, time, content) and follow-up
   items. Update the security section/register and the open questions if a new
   risk or control gap was found.
6. **Post-incident:** rotate any other secrets that could have been exposed,
   review admin accounts/sessions, and add a guard/test or docs update to prevent
   recurrence.

Useful internal references: session revocation in `modules/auth/services`,
account deletion in `AuthService.deleteAccount`, uploads deletion in
`UploadsService.deleteAllForUser`, audit log in `modules/admin`, and the
security policy in `SECURITY.md`.
