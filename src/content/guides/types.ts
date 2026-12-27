import type { Lang } from "@/lib/i18nRouting";

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Numbered steps; a section with steps also feeds HowTo structured data. */
  steps?: Array<{ name: string; text: string }>;
  /** A sample block shown in a monospace card, one line per entry. */
  example?: { title: string; lines: string[] };
}

/** Small per-language metadata, bundled everywhere (nav, footer, routes). */
export interface GuideMetaLocale {
  /** <title>, 60 characters or fewer */
  title: string;
  /** meta description, 155 characters or fewer */
  description: string;
  h1: string;
  /** Short label for breadcrumbs and cards */
  label: string;
}

/** Full article content, loaded only on the guide's own page. */
export interface GuideBodyLocale {
  /** Short answer shown first, above the fold */
  lead: string;
  sections: GuideSection[];
  faqs: Array<{ q: string; a: string }>;
  cta: { title: string; text: string; button: string };
  /**
   * Set on pages about one tool in the app; adds WebApplication structured data.
   * `offers` are the prices quoted on the page (BDT), so keep them equal to the page's own text
   * and to Admin -> Plans / Products.
   */
  app?: { name: string; features: string[]; offers?: Array<{ name: string; price: number }> };
}

export interface GuideMeta extends Record<Lang, GuideMetaLocale> {
  slug: string;
  /** ISO date the guide first went online; never changes, unlike `updated` */
  published: string;
  /** ISO date of the last meaningful content update */
  updated: string;
  /**
   * What the CTA opens, without the language prefix: /try to start a CV, or signing up (then the tool)
   * for tools that need an account. GuidePage adds the prefix with lp().
   */
  ctaHref: string;
  related: string[];
  /** Free tools that belong with this guide's topic, linked ahead of the related guides */
  tools?: GuideTool[];
  /** Sample CV image shown near the top of the guide (see GUIDE_SAMPLES) */
  sample?: GuideSampleKey;
}

export type GuideTool = "photo-signature-resizer" | "marriage-biodata-maker";

export type GuideSampleKey = "experienced" | "fresher" | "government" | "bank";

export type GuideBody = Record<Lang, GuideBodyLocale>;
