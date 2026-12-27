// What the admin page editors (Page Content, Menu Manager) used to save by default. The live database
// still holds it, so PageContentContext and both editors leave it out.

/**
 * Text the admin forms used to fill in and save without anyone choosing it. Some of it is untrue
 * (there is no card or SSLCommerz payment), so it counts as empty and each page shows its own text.
 * Exact matches only: whatever an admin writes themselves is shown.
 */
const STOCK_TEXT = new Set([
  "Pay with bKash, Nagad, SSLCommerz, or any Bangladeshi card",
  "bKash, Nagad, SSLCommerz",
  // What the form and a server migration saved next. The page names the wallets that are open.
  "Pay with bKash, Nagad or Rocket",
  "AI-powered resume builder for Bangladesh. Create professional, ATS-optimized resumes in minutes.",
  "Have questions? We're here to help you with anything related to our services.",
  "We're on a mission to help job seekers in Bangladesh land their dream jobs.",
  "To empower every job seeker with professional tools to create ATS-optimized resumes and stand out in the competitive job market.",
  "To be the leading resume builder platform in Bangladesh, helping millions of job seekers achieve their career goals.",
  "Why Choose Us",
  "AI CV Builder BD was built by professionals who understand the challenges of job hunting in Bangladesh. We combine AI technology with local market knowledge to deliver the best resume building experience.",
]);
export const isStockText = (value: unknown) => typeof value === "string" && STOCK_TEXT.has(value.trim());

export interface SocialLink {
  platform: string;
  url: string;
}

/** Profiles the admin forms used to fill in as samples. No such pages were set up. */
const SAMPLE_SOCIAL_URLS = new Set([
  "https://facebook.com/aicvbuilderbd",
  "https://linkedin.com/company/aicvbuilderbd",
  "https://twitter.com/aicvbuilderbd",
]);
export const isSampleSocialLink = (link: Partial<SocialLink>) => SAMPLE_SOCIAL_URLS.has(link.url?.trim() ?? "");

/**
 * Social links as the admin forms save them: blank rows left out, "https://" added when missing. The
 * forms never show a saved sample, so a sample address found here was typed for a page that now
 * exists: it is saved with "www.", which works the same and is not taken for the sample.
 */
export const socialLinksToSave = (links: SocialLink[]): SocialLink[] =>
  links.flatMap((link) => {
    const platform = link.platform?.trim();
    const typed = link.url?.trim();
    if (!platform || !typed) return [];
    const url = /^https?:\/\//i.test(typed) ? typed : `https://${typed}`;
    return [{ platform, url: isSampleSocialLink({ url }) ? url.replace("://", "://www.") : url }];
  });
