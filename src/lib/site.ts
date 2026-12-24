// Single source of truth for brand and canonical-origin values used in the client.

export const SITE_NAME = "AI CV Builder BD";
export const SITE_NAME_BN = "এআই সিভি বিল্ডার বিডি";

/** Canonical public origin without a trailing slash, e.g. https://aicvbuilderbd.online */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  import.meta.env.VITE_APP_URL ||
  "https://aicvbuilderbd.online"
).replace(/\/+$/, "");

/**
 * Contact address on every page, in structured data and in the legal texts, unless the admin sets
 * another one. Not an @aicvbuilderbd.online address: the domain has no MX records (checked
 * 2026-12-24), so mail to it would not arrive.
 */
export const SUPPORT_EMAIL = "mdikram295@gmail.com";

export const absoluteUrl = (path = "/") =>
  /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

export const siteName = (lang: string) => (lang === "bn" ? SITE_NAME_BN : SITE_NAME);
