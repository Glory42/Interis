import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;

export const cookiesDocument: LegalDocumentContent = {
  language: "en",
  label: "Cookies",
  title: "Cookie Policy",
  description:
    "Which cookies and browser storage Interis uses, why we use them, how long they last and how you can control them.",
  version: "1.3",
  effectiveDate: "2026-12-26",
  intro: [
    "This policy explains how Interis uses cookies and similar browser storage. It complements our Privacy Policy (/legal/privacy) and KVKK Aydınlatma Metni (/legal/kvkk).",
    "Short version: we use only strictly necessary authentication cookies and browser-local preferences. We do not use advertising cookies, third-party trackers or analytics, so there is no tracking to opt out of and no consent banner is needed today. If we ever add optional cookies or analytics, we will ask for consent first and update this policy.",
    "A Turkish translation of this policy is available at /legal/cookies-tr.",
  ],
  sections: [
    {
      id: "what-are-cookies",
      heading: "1. Cookies and browser storage",
      paragraphs: [
        "Cookies are small files a site stores in your browser and sends back with requests. Local storage and session storage are browser-side key-value stores that are not sent with every request; session storage is cleared when the browser session ends, while local storage remains until you or the site clears it. We also use a service worker cache for the installable app shell, which never caches API responses.",
      ],
    },
    {
      id: "essential-cookies",
      heading: "2. Strictly necessary cookies",
      paragraphs: ["These cookies keep you signed in and protect the site. They cannot be switched off without breaking login."],
      bullets: [
        "interis_access_token — set by the Interis API. Short-lived signed access token used to authenticate your requests. HttpOnly, Secure in production, SameSite=None in production (Lax in local development). Expires after 15 minutes by default (JWT_ACCESS_TTL_SECONDS). The cookie name can be changed by deployment configuration.",
        "interis_refresh_token — set by the Interis API. Opaque refresh token used to renew your session; only its hash is stored in our database. HttpOnly, Secure in production, SameSite=None in production (Lax in local development). Expires after 30 days by default (REFRESH_TOKEN_TTL_SECONDS). Clearing it signs you out.",
        "Cloudflare edge cookies (for example __cf_bm and cf_clearance) — may be set by Cloudflare, our CDN and security provider, when its bot protection or security challenge runs. They help distinguish real visitors from automated abuse; their exact names and lifetimes are controlled by Cloudflare's settings and may change.",
      ],
    },
    {
      id: "browser-storage",
      heading: "3. Local and session storage",
      paragraphs: ["Interis keeps the following values in your browser. None of them is used for advertising or shared with third parties."],
      bullets: [
        "tic-theme-id (localStorage) — remembers the visual theme you selected so pages load in the right colours. Local storage reads and writes also happen in the inline bootstrap script in the page head; kept until you clear site data.",
        "interis:locale (localStorage) — remembers the interface language you chose (en or tr) so pages load in that language. Local storage reads also happen in the inline bootstrap script in the page head; kept until you clear site data.",
        "tic-secret-theme-unlocked (localStorage) — remembers that you unlocked the secret theme in this browser; kept until removed or site data is cleared.",
        "tic-secret-theme-pending-save (localStorage) — temporarily records a secret-theme unlock that still needs to be synced to your account; removed once synced or cleared.",
        "interis:goal-reached:<userId>:<year> (localStorage) — remembers that you already saw the one-time feed note for reaching a yearly watch goal; kept for that browser and year.",
        "interis:review-draft:<key> (localStorage) — saves an unsaved review or note draft so a refresh does not lose your text; overwritten as you type and cleared when the draft is emptied.",
        "interis:watch-region (localStorage) — remembers the country/region used for where-to-watch provider availability when you choose one manually; kept until changed or cleared.",
        "interis:recent-searches (localStorage) — stores your last up to eight search queries on this browser; updated on each search and cleared when you clear recent searches or site data.",
        "interis:onboarding-taste:<userId> (sessionStorage) — keeps your taste picks across page refreshes during onboarding; cleared when the browser session ends or picks are saved.",
        "interis:recap-banner:<userId>:<year> (localStorage) — remembers that you dismissed the yearly recap banner; kept for that browser and year.",
        "interis:recap-sound (localStorage) — remembers whether sound is muted in the yearly recap story; kept until changed or cleared.",
      ],
    },
    {
      id: "no-tracking",
      heading: "4. No analytics, advertising or third-party tracking",
      paragraphs: [
        "We do not embed analytics scripts, advertising pixels, social media buttons or third-party trackers, and we do not sell data. Film posters and metadata are loaded from TMDB's image and API infrastructure, which receives normal request information such as your IP address and browser details when your browser fetches those images. Our hosting providers Cloudflare and Render process request metadata to deliver and protect the service as described in the Privacy Policy.",
      ],
    },
    {
      id: "managing",
      heading: "5. How to control cookies and storage",
      bullets: [
        "You can block or delete cookies in your browser settings. Blocking the authentication cookies will prevent you from signing in or staying signed in.",
        "You can clear localStorage and sessionStorage (often under Site data or Storage in browser settings) to remove preferences, drafts and recent searches. This also resets theme and dismissed banners.",
        "Most browsers offer a private/incognito mode that clears session data when closed, and you can clear all site data for interis.gorkemkaryol.dev at any time.",
        "Because we do not use tracking cookies, there is no opt-out link or Global Privacy Control signal to process; we honour browser storage deletion.",
      ],
    },
    {
      id: "changes-contact",
      heading: "6. Changes and contact",
      paragraphs: [
        `We will update this policy, with a new version and effective date, before changing how cookies or browser storage work. Questions about this policy can be sent to ${email}.`,
        `Controller: ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.capacity}, ${LEGAL_CONTROLLER.jurisdiction}.`,
      ],
    },
  ],
  related: [
    { id: "privacy", note: "How we handle your personal data" },
    { id: "privacy-tr", note: "Turkish translation" },
    { id: "kvkk", note: "KVKK Aydınlatma Metni (Türkçe)" },
    { id: "terms", note: "Terms of Service" },
    { id: "terms-tr", note: "Turkish translation" },
    { id: "cookies-tr", note: "Turkish translation" },
  ],
};
