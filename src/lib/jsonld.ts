import { SITE_NAME, SITE_NAME_BN, SITE_URL, SUPPORT_EMAIL, absoluteUrl } from "@/lib/site";
import type { Lang } from "@/lib/i18nRouting";

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

/**
 * The organisation as publisher or author. Only the home and about pages carry the full
 * Organization node, so a bare { "@id" } pointed at nothing on every other page; with the name
 * and logo inline, each page's data is complete by itself (Google reads pages one at a time).
 */
const PUBLISHER = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png"), width: 512, height: 512 },
};

/** Other names people search for the brand; Google may use them as the site name in results. */
const ALTERNATE_NAMES = [SITE_NAME_BN, "AI CV Builder", "AICVBuilderBD", "CV Builder BD"];

const FEATURES: Record<Lang, string[]> = {
  en: [
    "AI CV builder",
    "Free CV builder online",
    "Online CV maker",
    "AI ATS checker with score and missing keywords (Premium)",
    "AI writing help for career objective and experience",
    "AI cover letter generator (Premium)",
    "Bangladeshi, ATS and international CV templates",
    "CV in Bangla and English",
    "PDF download",
  ],
  bn: [
    "এআই সিভি বিল্ডার",
    "ফ্রি অনলাইন সিভি বিল্ডার",
    "অনলাইন সিভি মেকার",
    "স্কোর ও অনুপস্থিত কিওয়ার্ডসহ এআই ATS চেকার (প্রিমিয়াম)",
    "ক্যারিয়ার অবজেক্টিভ ও অভিজ্ঞতা লিখতে এআই সাহায্য",
    "এআই কভার লেটার জেনারেটর (প্রিমিয়াম)",
    "বাংলাদেশি, ATS ও আন্তর্জাতিক সিভি টেমপ্লেট",
    "বাংলা ও ইংরেজিতে সিভি",
    "পিডিএফ ডাউনলোড",
  ],
};

/**
 * `socialLinks` are the profiles set in Admin -> Page Content (home page), from usePageContent(), which
 * leaves out the made-up sample profiles older admin screens saved. As `sameAs` they tell Google these
 * profiles (Facebook above all, in Bangladesh) belong to this organisation.
 */
export const organizationLd = (socialLinks: Array<{ url: string }> = []) => {
  const sameAs = [...new Set(socialLinks.map((link) => link.url?.trim()).filter((url) => /^https?:\/\//i.test(url ?? "")))];
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: ALTERNATE_NAMES,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png"), width: 512, height: 512 },
    image: absoluteUrl("/og-image.jpg"),
    email: SUPPORT_EMAIL,
    areaServed: { "@type": "Country", name: "Bangladesh" },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      areaServed: "BD",
      availableLanguage: ["en", "bn"],
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
};

// No SearchAction: the site has no on-site search results page to point it at.
export const websiteLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": SITE_ID,
  name: SITE_NAME,
  alternateName: ALTERNATE_NAMES,
  url: SITE_URL,
  inLanguage: ["en-BD", "bn-BD"],
  publisher: PUBLISHER,
  ...(lang === "bn" ? { description: "বাংলা ও ইংরেজিতে ফ্রি এআই সিভি বিল্ডার ও অনলাইন সিভি মেকার" } : { description: "Free AI CV builder online and CV maker for Bangladesh" }),
});

/** The home page itself, tied to the site and organisation, with its main picture for image results. */
export const webPageLd = (input: {
  name: string;
  description: string;
  path: string;
  lang: Lang;
  image: { src: string; width: number; height: number; caption: string };
}) => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${absoluteUrl(input.path)}#webpage`,
  url: absoluteUrl(input.path),
  name: input.name,
  description: input.description,
  inLanguage: input.lang === "bn" ? "bn-BD" : "en-BD",
  isPartOf: { "@type": "WebSite", "@id": SITE_ID, name: SITE_NAME, url: SITE_URL },
  about: { "@id": ORG_ID },
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: absoluteUrl(input.image.src),
    width: input.image.width,
    height: input.image.height,
    caption: input.image.caption,
  },
});

export const webApplicationLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: lang === "bn" ? SITE_NAME_BN : SITE_NAME,
  alternateName: lang === "bn" ? SITE_NAME : SITE_NAME_BN,
  description:
    lang === "bn"
      ? "বাংলাদেশের চাকরিপ্রার্থীদের জন্য এআই সিভি বিল্ডার ও অনলাইন সিভি মেকার, ফ্রি প্ল্যানসহ। এআই ATS চেকার প্রিমিয়ামের অংশ।"
      : "AI CV builder and online CV maker for job seekers in Bangladesh, with a free plan. The AI ATS checker is part of Premium.",
  url: absoluteUrl(lang === "bn" ? "/bn" : "/"),
  image: absoluteUrl("/og-image.jpg"),
  screenshot: absoluteUrl("/samples/experienced-cv-sample.webp"),
  featureList: FEATURES[lang],
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (web browser)",
  inLanguage: lang === "bn" ? "bn-BD" : "en-BD",
  browserRequirements: "Requires JavaScript",
  publisher: PUBLISHER,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "BDT",
    availability: "https://schema.org/InStock",
  },
});

/** A single tool inside the app (such as the ATS checker), for its landing page. */
export const toolLd = (input: {
  name: string;
  description: string;
  path: string;
  features: string[];
  lang: Lang;
  /** Prices in BDT that the page itself states */
  offers?: Array<{ name: string; price: number }>;
}) => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: input.name,
  description: input.description,
  url: absoluteUrl(input.path),
  image: absoluteUrl("/og-image.jpg"),
  inLanguage: input.lang === "bn" ? "bn-BD" : "en-BD",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (web browser)",
  browserRequirements: "Requires JavaScript",
  featureList: input.features,
  isPartOf: { "@type": "WebSite", "@id": SITE_ID, name: SITE_NAME, url: SITE_URL },
  publisher: PUBLISHER,
  ...(input.offers?.length
    ? {
        offers: input.offers.map((offer) => ({
          "@type": "Offer",
          name: offer.name,
          price: String(offer.price),
          priceCurrency: "BDT",
          availability: "https://schema.org/InStock",
          url: absoluteUrl(input.path),
        })),
      }
    : {}),
});

/** The builder with one Offer per paid/free plan price, for the pricing page. */
export const pricingLd = (
  plans: Array<{ name: string; description?: string; priceWeekly?: number; priceMonthly: number; priceYearly: number; currency?: string }>,
  lang: Lang,
  /** One-time extras (Admin -> Products) listed on the page */
  products: Array<{ name: string; description?: string; price: number; currency?: string }> = []
) => {
  const url = absoluteUrl(lang === "bn" ? "/bn/pricing" : "/pricing");
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: lang === "bn" ? SITE_NAME_BN : SITE_NAME,
    url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (web browser)",
    publisher: PUBLISHER,
    offers: [
      ...plans.flatMap((plan) => {
        const currency = plan.currency || "BDT";
        const offer = (price: number, unit: "WEE" | "MON" | "ANN") => ({
          "@type": "Offer",
          name: plan.name,
          ...(plan.description ? { description: plan.description } : {}),
          price: String(price),
          priceCurrency: currency,
          availability: "https://schema.org/InStock",
          url,
          ...(price > 0
            ? { priceSpecification: { "@type": "UnitPriceSpecification", price: String(price), priceCurrency: currency, billingDuration: 1, billingIncrement: 1, unitCode: unit } }
            : {}),
        });
        if (!plan.priceWeekly && !plan.priceMonthly && !plan.priceYearly) return [offer(0, "MON")];
        return [
          ...(plan.priceWeekly ? [offer(plan.priceWeekly, "WEE")] : []),
          ...(plan.priceMonthly ? [offer(plan.priceMonthly, "MON")] : []),
          ...(plan.priceYearly ? [offer(plan.priceYearly, "ANN")] : []),
        ];
      }),
      ...products.map((product) => ({
        "@type": "Offer",
        name: product.name,
        ...(product.description ? { description: product.description } : {}),
        price: String(product.price),
        priceCurrency: product.currency || "BDT",
        availability: "https://schema.org/InStock",
        url,
      })),
    ],
  };
};

export const breadcrumbLd = (items: Array<{ name: string; path: string }>) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const faqLd = (faqs: Array<{ q: string; a: string }>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
});

export const howToLd = (input: { name: string; description: string; steps: Array<{ name: string; text: string }>; lang: Lang }) => ({
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: input.name,
  description: input.description,
  inLanguage: input.lang === "bn" ? "bn-BD" : "en-BD",
  step: input.steps.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: step.name,
    text: step.text,
  })),
});

export const articleLd = (input: {
  headline: string;
  description: string;
  path: string;
  lang: Lang;
  datePublished: string;
  dateModified: string;
  image?: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: input.headline,
  description: input.description,
  inLanguage: input.lang === "bn" ? "bn-BD" : "en-BD",
  url: absoluteUrl(input.path),
  mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(input.path) },
  image: absoluteUrl(input.image || "/og-image.jpg"),
  datePublished: input.datePublished,
  dateModified: input.dateModified,
  author: PUBLISHER,
  publisher: PUBLISHER,
  isPartOf: { "@type": "WebSite", "@id": SITE_ID, name: SITE_NAME, url: SITE_URL },
});

/** A list of pages on this site (the guides hub), so Google sees the hub as a collection of articles. */
export const itemListLd = (input: { name: string; path: string; items: Array<{ name: string; path: string }> }) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: input.name,
  url: absoluteUrl(input.path),
  numberOfItems: input.items.length,
  itemListElement: input.items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    url: absoluteUrl(item.path),
  })),
});
