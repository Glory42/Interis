import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;
const site = LEGAL_CONTROLLER.site;

export const privacyDocument: LegalDocumentContent = {
  language: "en",
  label: "Privacy",
  title: "Privacy Policy",
  description:
    "What personal data Interis processes, why we process it, who we share it with, and the choices and rights you have.",
  version: "1.3",
  effectiveDate: "2026-12-26",
  intro: [
    `Interis (${site}) is a social film and TV journal operated by ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.capacity}, based in the ${LEGAL_CONTROLLER.jurisdiction}. We are the data controller for the personal data described in this policy.`,
    `This policy explains how we handle personal data and is written to meet the transparency expectations of the EU/UK GDPR and the Turkish Personal Data Protection Law (KVKK). Turkish readers can find the KVKK aydınlatma metni at /legal/kvkk. If you have questions or want to exercise a right, email ${email}.`,
    "A Turkish translation of this policy is available at /legal/privacy-tr.",
  ],
  sections: [
    {
      id: "data-we-collect",
      heading: "1. Data we collect",
      paragraphs: [
        "We collect only the data needed to run the service. You provide most of it directly when you create an account and use Interis:",
      ],
      bullets: [
        "Account data: username, display name, email address, password hash, and a security question and hashed answer used for account recovery.",
        "Profile data: bio, optional location text, avatar image, favourite genres, optional social links (platform handles or profile URLs you choose to add), selected interface language, selected theme, top picks and onboarding status. Bio, location, avatar, social links and profile content you save are shown on your public profile unless stated otherwise; social links open external platforms we do not control.",
        "Journal and content data: diary entries (watched date, rating, rewatch flag, tags, optional private note), reviews, comments, posts, lists and list entries, watch goals, season/episode progress, likes, watchlist items and other interactions.",
        "Social data: who you follow and who follows you, activity feed records, blocks and mutes, and notification inbox records.",
        "Push notification data: if you turn on browser push notifications, we store the subscription endpoint, encryption keys, browser user-agent string, delivery status and your notification category preferences.",
        "Technical and security data: authentication session records (refresh token hashes, IP address, user-agent, expiry and revocation times), rate-limit counters processed in memory, and server logs that may contain request metadata such as IP address, timestamp and error details.",
        "Moderation data: reports you submit or that concern your content, including a snapshot of the reported content, reason, details, resolution notes, and admin audit records of moderation actions.",
        "Communications: emails or messages you send us for support, privacy requests or security reports.",
      ],
    },
    {
      id: "how-we-use",
      heading: "2. How and why we use data",
      paragraphs: [
        "We process personal data for the following purposes, mapped to the legal bases under Article 6 GDPR and Article 5 KVKK:",
      ],
      bullets: [
        "Providing and operating Interis (creating your account, signing you in, storing and displaying your diary, reviews, lists, follows, feed, notifications and public profile): performance of our contract with you (GDPR Art. 6(1)(b); KVKK Art. 5(2)(c)).",
        "Sending browser push notifications you enable: your consent (GDPR Art. 6(1)(a); KVKK Art. 5(1)), which you can withdraw at any time in notification settings or your browser settings.",
        "Keeping accounts and the service secure (session management, token reuse detection, rate limiting, detecting abuse, protecting private notes, admin audit logging): our legitimate interests in operating a safe service (GDPR Art. 6(1)(f); KVKK Art. 5(2)(f)), and performance of the contract where the processing is necessary to provide the service.",
        "Handling reports, enforcing our Terms of Service, preventing abuse and establishing or defending legal claims: our legitimate interests (GDPR Art. 6(1)(f); KVKK Art. 5(2)(f)).",
        "Complying with legal obligations and responding to lawful requests: legal obligation (GDPR Art. 6(1)(c); KVKK Art. 5(2)(ç)).",
        "Responding to support and privacy requests: performance of the contract and our legitimate interests in answering you.",
      ],
    },
    {
      id: "public-information",
      heading: "3. Public information and the public API",
      paragraphs: [
        "Interis is a social journal: your username, profile details (including any social links you add), diary entries, reviews, comments, public lists, likes, watchlist and top picks are visible to other users and, where public, to anyone visiting the site. We also expose public profile data through a read-only public API used by widgets and external sites.",
        "Private lists, private notes and account settings are not shown on your public profile or through the public API. Public information can be copied or indexed by search engines and other people; think before sharing personal details in public fields. Do not put sensitive information (for example health, religion, ethnicity, political views, sexual orientation or biometric data) in free-text fields.",
      ],
    },
    {
      id: "cookies",
      heading: "4. Cookies and browser storage",
      paragraphs: [
        "We use strictly necessary authentication cookies to keep you signed in. We do not use advertising cookies, third-party tracking or analytics tools. Local and session storage in your browser remembers preferences, drafts and recent searches.",
        "The full list of cookies and storage keys, their purposes and lifetimes is in our Cookie Policy at /legal/cookies.",
      ],
    },
    {
      id: "sharing",
      heading: "5. Sharing and recipients",
      paragraphs: [
        "We do not sell personal data, share it with advertisers, or use it to train AI models. We use service providers (processors) that process data on our behalf under their terms:",
      ],
      bullets: [
        "Neon — managed PostgreSQL database hosting. Stores all application data described above.",
        "Render — hosts the Interis API. Processes API requests and may keep request logs containing IP addresses and error metadata.",
        "Cloudflare — hosts the web app and documentation, provides CDN/edge security and bot protection, and stores uploaded avatar images in R2 object storage.",
        "TMDB — provides film and TV metadata and images. Interis sends search queries, title/person identifiers, a watch-region code and the requested content language; we do not send your account identifiers.",
        "Web Push services — browser push providers (depending on your browser, for example Google, Mozilla, Apple or Microsoft) deliver push notifications to your device using the subscription you enabled.",
      ],
    },
    {
      id: "international-transfers",
      heading: "6. International transfers",
      paragraphs: [
        "Our providers may process personal data outside your country, including in the United States, where their infrastructure is located. Where data protection law requires safeguards for international transfers, we rely on the data processing terms and, where applicable, standard contractual clauses made available by our providers. For transfers under KVKK, we aim to use the safeguards required by Article 9 and will update our records as provider terms are confirmed. You can contact us for more information about the safeguards used.",
      ],
    },
    {
      id: "retention",
      heading: "7. How long we keep data",
      bullets: [
        "Account, profile and content data: kept while your account exists. You can delete your account at any time in Settings → Account deletion; we then delete your account record, related content and uploaded avatars, and revoke your sessions.",
        "Sessions: access tokens expire after 15 minutes and refresh sessions after 30 days by default; revoked sessions are invalidated immediately.",
        "Push subscriptions: kept until you disable notifications or delete your account.",
        "Moderation reports, resolution notes and admin audit entries: kept for as long as necessary to handle reports, protect users and establish or defend legal claims. Some audit entries keep the actor's username after an account is deleted.",
        "Server logs and provider backups: retained for the periods set by our hosting, database and CDN providers. Backup copies may persist until they roll out of the provider's backup cycle.",
        "Privacy and support correspondence: kept only as long as needed to resolve the request and meet legal obligations.",
      ],
    },
    {
      id: "security",
      heading: "8. Security",
      paragraphs: [
        "We protect personal data with HTTPS in transit, argon2id hashing for passwords and security answers, hashed refresh tokens, httpOnly cookies, rate limiting, private notes that are only returned to their owner, and an admin audit log of moderation actions. No method of transmission or storage is completely secure; if we become aware of a breach affecting your data, we will take steps to contain it and notify you and authorities where the law requires.",
      ],
    },
    {
      id: "your-rights",
      heading: "9. Your rights",
      paragraphs: [
        "Depending on where you live, you may have the right to: access your personal data; receive a copy of it; correct inaccurate data; delete it; restrict or object to certain processing; receive data you provided in a portable format; withdraw consent (for example for push notifications); and lodge a complaint with a data protection authority. Under KVKK you also have the rights listed in Article 11, set out in the Turkish notice.",
        "You can update profile and account data in Settings, download your diary as CSV in Settings → Your data, and delete your account in Settings → Account deletion. For any other request, email us. We may ask you to verify your identity before acting, and we will respond within the time required by law (normally 30 days under KVKK and one month under GDPR). Exercising these rights is free unless a request is manifestly unfounded or excessive.",
      ],
    },
    {
      id: "children",
      heading: "10. Children",
      paragraphs: [
        "Interis is not intended for children under 16. If you are at least 16 but under 18, you need permission from a parent or guardian to use the service. If we learn that an account belongs to a child under 16, we will delete it and the associated data. Contact us if you believe a child has created an account.",
      ],
    },
    {
      id: "changes-contact",
      heading: "11. Changes and contact",
      paragraphs: [
        `We do not make automated decisions or profile you for marketing. We may update this policy as the service changes; the version and effective date are shown at the top, and material changes will be announced on the site or by email where appropriate.`,
        `Controller and contact: ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.capacity}, ${LEGAL_CONTROLLER.jurisdiction} — ${email}. You can also complain to the Turkish Personal Data Protection Authority (KVKK) or your local supervisory authority.`,
      ],
    },
  ],
  related: [
    { id: "privacy-tr", note: "Turkish translation" },
    { id: "kvkk", note: "KVKK Aydınlatma Metni (Türkçe)" },
    { id: "cookies", note: "Which cookies and browser storage we use" },
    { id: "cookies-tr", note: "Turkish translation" },
    { id: "terms", note: "The rules for using Interis" },
    { id: "terms-tr", note: "Turkish translation" },
  ],
};
