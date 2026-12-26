import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;
const site = LEGAL_CONTROLLER.site;

export const termsDocument: LegalDocumentContent = {
  language: "en",
  label: "Terms",
  title: "Terms of Service",
  description: "The agreement between you and Interis for using the site, apps and public API.",
  version: "1.1",
  effectiveDate: "2026-12-26",
  intro: [
    `These Terms of Service ("Terms") govern your access to and use of Interis (${site}) and its API, operated by ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.capacity}, in the ${LEGAL_CONTROLLER.jurisdiction}.`,
    `By creating an account or using Interis, you agree to these Terms and acknowledge our Privacy Policy (/legal/privacy) and KVKK Aydınlatma Metni (/legal/kvkk). If you do not agree, do not use the service. Questions can be sent to ${email}.`,
    "A Turkish translation of these Terms is available at /legal/terms-tr.",
  ],
  sections: [
    {
      id: "eligibility",
      heading: "1. Eligibility",
      bullets: [
        "You must be at least 16 years old to use Interis. If you are 16 or older but still a minor where you live, you need permission from a parent or guardian.",
        "You must be legally able to enter into this agreement and not barred from using the service under applicable law.",
        "You may hold one account and must provide accurate signup information. Do not impersonate another person or create accounts to evade moderation.",
      ],
    },
    {
      id: "accounts",
      heading: "2. Your account",
      paragraphs: [
        "Keep your password, email and security question answer secure; you are responsible for activity under your account. Tell us promptly if you believe your account has been compromised. We may suspend or limit accounts to protect users or enforce these Terms.",
        "You can change your account settings, export your diary as CSV and delete your account at any time in Settings. Account deletion is permanent; we delete your profile, content and uploaded avatars as described in the Privacy Policy, except where we must keep limited moderation or audit records.",
      ],
    },
    {
      id: "user-content",
      heading: "3. Your content",
      paragraphs: [
        "You keep ownership of the diary entries, reviews, comments, posts, lists and other content you create. To operate Interis, you grant us a worldwide, non-exclusive, royalty-free licence to host, store, reproduce, adapt (for example resizing images or generating link previews), display and make your content available as needed to run the service, including on public profiles, in the public API and in link previews.",
        "You are responsible for your content and confirm you have the rights to post it. Content you make public can be viewed, shared and copied by others, including through our read-only public API. Do not post content that is illegal, defamatory, harassing, hateful, sexually exploitative of minors, spam, malware, or that infringes someone else's rights or privacy.",
      ],
    },
    {
      id: "acceptable-use",
      heading: "4. Acceptable use",
      bullets: [
        "Do not harass, threaten, dox, impersonate or deceive other people, or encourage others to do so.",
        "Do not scrape, crawl or bulk-collect data from Interis or its API except through the documented public API within its rate limits, and do not use the public API to build profiles of people or sell their data.",
        "Do not bypass rate limits, security controls or access controls, probe or attack the service, send malware, or disrupt other users' use of Interis.",
        "Do not use Interis for spam, unsolicited advertising, fraud, or to break the law.",
        "We may investigate and report suspected unlawful activity to the relevant authorities.",
      ],
    },
    {
      id: "public-data",
      heading: "5. Public profiles, public API and third-party data",
      paragraphs: [
        "Profiles, public diary entries, reviews and public lists are visible to anyone and may be indexed by search engines. Private lists and private notes are not shown publicly. The read-only public API is intended for widgets and external sites showing a user's public data; it must not be used to abuse, overload or de-anonymise people.",
        "Film and TV metadata, posters and other catalogue data come from TMDB. Interis uses the TMDB API but is not endorsed or certified by TMDB. Third-party content and services are provided subject to their own terms.",
      ],
    },
    {
      id: "moderation",
      heading: "6. Moderation and termination",
      paragraphs: [
        "We are a small service and do not pre-screen all content. We may remove or restrict content, suspend or terminate accounts, and keep records of moderation actions when we believe content or behaviour violates these Terms, poses a risk to users, or is required by law. Reports can be submitted by users and reviewed by administrators.",
        "If we suspend or terminate your account for a violation, you may appeal by emailing us. We may also restrict access to features or stop offering the service, in whole or in part, at any time.",
      ],
    },
    {
      id: "copyright",
      heading: "7. Copyright complaints",
      paragraphs: [
        `If you believe content on Interis infringes your copyright or other rights, email ${email} with your contact details, a description of the work, the link or location of the content, a statement that you have a good-faith belief the use is unauthorised, and a statement that the information is accurate and that you are authorised to act. We will review the complaint and may remove content or disable accounts that repeatedly infringe.`,
      ],
    },
    {
      id: "availability",
      heading: "8. Availability and changes",
      paragraphs: [
        "Interis is a personal project provided free of charge. The service may be changed, interrupted, limited or discontinued at any time, including for maintenance, abuse mitigation or infrastructure issues. We do not guarantee that the service will be uninterrupted, error-free or that data will always be available; keep your own copy of anything important using the diary export.",
      ],
    },
    {
      id: "disclaimers",
      heading: "9. Disclaimers and limitation of liability",
      paragraphs: [
        "To the maximum extent permitted by law, Interis is provided \"as is\" and \"as available\", without warranties of any kind, whether express or implied, including fitness for a particular purpose and non-infringement. We are not liable for indirect, incidental, special, consequential or punitive damages, or for loss of data, profits or goodwill, arising out of your use of or inability to use the service.",
        "Nothing in these Terms excludes or limits liability that cannot be excluded or limited by law, including for fraud, wilful misconduct, or your mandatory consumer rights. If you are a consumer, you keep the mandatory protections of the law of your country of residence.",
      ],
    },
    {
      id: "indemnity",
      heading: "10. Your responsibility",
      paragraphs: [
        "To the extent permitted by law, you agree to be responsible for claims, losses or costs arising from your content, your use of the service, or your breach of these Terms or the rights of others. We will tell you about any claim we receive that relates to your conduct.",
      ],
    },
    {
      id: "changes",
      heading: "11. Changes to these Terms",
      paragraphs: [
        "We may update these Terms as the service evolves. The current version and effective date appear at the top of this page. If a change materially affects your rights, we will give reasonable notice on the site or by email where appropriate. Continuing to use Interis after the effective date means you accept the updated Terms; if you do not agree, you can stop using the service and delete your account.",
      ],
    },
    {
      id: "law-contact",
      heading: "12. Governing law and contact",
      paragraphs: [
        `These Terms are governed by the laws of the ${LEGAL_CONTROLLER.jurisdiction}, without prejudice to mandatory consumer protections in your country of residence. Disputes are subject to the courts of the ${LEGAL_CONTROLLER.jurisdiction}, except where the law gives you the right to bring a claim in your local courts.`,
        `Please contact us first at ${email} so we can try to resolve any issue informally. Controller: ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.capacity}, ${LEGAL_CONTROLLER.jurisdiction}.`,
      ],
    },
  ],
  related: [
    { id: "privacy", note: "How we handle your personal data" },
    { id: "privacy-tr", note: "Turkish translation" },
    { id: "kvkk", note: "KVKK Aydınlatma Metni (Türkçe)" },
    { id: "cookies", note: "Cookies and browser storage" },
    { id: "cookies-tr", note: "Turkish translation" },
    { id: "terms-tr", note: "Turkish translation" },
  ],
};
