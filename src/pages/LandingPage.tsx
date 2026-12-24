import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Sparkles,
  Target,
  Mail,
  FileText,
  Languages,
  Download,
  Check,
  ArrowRight,
  ChevronRight,
  ClipboardList,
  Wand2,
  MessagesSquare,
  PenLine,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/seo/SEO";
import { usePageContent } from "@/context/PageContentContext";
import { GUIDES, GUIDE_SAMPLES, getGuide, type GuideMeta } from "@/content/guides";
import { useLang } from "@/lib/useLang";
import api from "@/lib/api";
import { localNumber } from "@/lib/trial";
import type { BlogPost, SubscriptionPlan } from "@/types";
import { faqLd, organizationLd, webApplicationLd, webPageLd, websiteLd } from "@/lib/jsonld";

const featureIcons = [Sparkles, Target, Mail, FileText, Download, Languages];
const featureKeys = ["aiWriting", "tailor", "coverLetter", "templates", "pdf", "bilingual"] as const;
const stepIcons = [ClipboardList, Wand2, Download];

// Real CVs made with the builder (public/samples). Each card links to the guide for that format;
// the "-480" copies are the same pictures at 480px wide, for phones and the small cards.
const SAMPLES = [
  { key: "experienced", slug: "cv-format-bangladesh" },
  { key: "fresher", slug: "fresher-cv-format" },
  { key: "government", slug: "government-job-cv" },
  { key: "bank", slug: "bank-job-cv" },
] as const;
const HERO_SAMPLE = GUIDE_SAMPLES.experienced;
const sampleSrcSet = (src: string) => `${src.replace(/\.webp$/, "-480.webp")} 480w, ${src} 830w`;

// Pages about one tool or paid option each; the home page links to them by name
const TOOL_PAGES = [
  { slug: "ai-ats-checker", Icon: Target },
  { slug: "ai-cover-letter-generator", Icon: Mail },
  { slug: "ai-interview-practice", Icon: MessagesSquare },
  { slug: "cv-maker-without-watermark", Icon: Download },
  { slug: "cv-writing-service-bangladesh", Icon: PenLine },
  { slug: "cv-screening-for-employers", Icon: Users },
];

// Guides by topic. Tool pages have their own section above; a new guide that isn't listed here
// still gets its link, under "writing".
const FORMAT_GUIDES = new Set(["cv-format-bangladesh", "cv-format-pdf-download", "best-free-cv-maker", "fresher-cv-format", "biodata-format", "bdjobs-cv-format", "ats-friendly-cv"]);
const JOB_GUIDES = new Set(["government-job-cv", "bank-job-cv", "abroad-job-cv", "ngo-job-cv", "teacher-job-cv", "garments-job-cv"]);
const TOOL_SLUGS = new Set(TOOL_PAGES.map((tool) => tool.slug));
const guideGroup = (guide: GuideMeta) => (FORMAT_GUIDES.has(guide.slug) ? "format" : JOB_GUIDES.has(guide.slug) ? "jobs" : "writing");
const GUIDE_GROUPS = (["format", "jobs", "writing"] as const).map((key) => ({
  key,
  guides: GUIDES.filter((guide) => !TOOL_SLUGS.has(guide.slug) && guideGroup(guide) === key),
}));

// Stock text older admin screens saved into the CMS without anyone choosing it. It replaced the
// keyworded H1 ("Free AI CV Builder for Jobs in Bangladesh") on the live site, so it is ignored.
const STOCK_HERO_TEXT = new Set([
  "Build Your Perfect Resume with AI",
  "Create ATS-optimized resumes in minutes",
  "Create ATS-optimized resumes in minutes with our AI-powered resume builder. Get hired faster with AI CV Builder BD.",
]);
const cmsText = (value: unknown) =>
  typeof value === "string" && value.trim() && !STOCK_HERO_TEXT.has(value.trim()) ? value : undefined;

// The "!" on border-primary below is needed: index.css sets a border colour on every element
// outside Tailwind's layers, which beats a plain utility class.
const linkClass = "font-medium text-primary underline-offset-4 hover:underline dark:text-blue-400";
const iconClass = "text-primary dark:text-blue-400";

/** Section heading with its supporting sentence, left-aligned like the content under it. */
function SectionHeading({ id, title, text }: { id: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-balance text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
      {text && <p className="mt-3 text-lg text-muted">{text}</p>}
    </div>
  );
}

/** The page title with its key phrase in the brand colour; an admin's own title stays plain. */
function HeroTitle({ title, accent }: { title: string; accent: string }) {
  const at = title.indexOf(accent);
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at)}
      <span className={iconClass}>{accent}</span>
      {title.slice(at + accent.length)}
    </>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const { getPageContent, headerFooterContent } = usePageContent();
  const homeContent = getPageContent("home");

  // Admin CMS overrides, with translated defaults
  const heroTitle = cmsText(homeContent?.heroTitle) || t("landing.heroTitle");
  const heroSubtitle = cmsText(homeContent?.heroSubtitle) || t("landing.heroSubtitle");
  const heroCTA = (homeContent?.heroCTA as string) || t("landing.heroCta");
  const heroCTASecondary = (homeContent?.heroCTASecondary as string) || t("landing.heroCtaSecondary");

  // Stats appear only when an admin enters real numbers in the CMS
  let stats: Array<{ value: string; label: string }> = [];
  if (typeof homeContent?.statsSection === "string") {
    try {
      const parsed = JSON.parse(homeContent.statsSection);
      if (Array.isArray(parsed)) stats = parsed;
    } catch {
      /* ignore malformed CMS JSON */
    }
  }

  // Same query as the guides hub (/blog). The build embeds the result (scripts/prerender.mjs), so
  // the static page already lists the posts and the browser doesn't ask again on load.
  const { data: blogData } = useQuery({
    queryKey: ["blogs", lang],
    queryFn: async () => {
      const { data } = await api.get("/blogs", { params: { language: lang } });
      return data.data as { blogs: BlogPost[] };
    },
    // Three article links don't need to be re-fetched every time the tab gets focus again
    staleTime: 10 * 60_000,
    refetchOnWindowFocus: false,
  });
  // Same query as the pricing page, also embedded by the build, so prices are in the static HTML
  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => (await api.get("/payments/plans")).data.data as SubscriptionPlan[],
    staleTime: 10 * 60_000,
    refetchOnWindowFocus: false,
  });
  const freePlan = plans?.find((plan) => plan.slug === "free");
  const premiumPlan = plans?.find((plan) => plan.slug === "premium");
  const latestPosts = blogData?.blogs?.slice(0, 3) ?? [];

  const faqs = (t("landing.faqs", { returnObjects: true }) as Array<{ q: string; a: string }>) || [];
  const toolPages = TOOL_PAGES.flatMap(({ slug, Icon }) => {
    const guide = getGuide(slug);
    return guide ? [{ guide, Icon }] : [];
  });
  const formatGuide = getGuide("cv-format-bangladesh");
  const points = t("landing.bdPoints", { returnObjects: true }) as string[];
  const facts = stats.length ? stats : (t("landing.facts", { returnObjects: true }) as Array<{ value: string; label: string }>);

  const taka = (amount: number) => `৳${localNumber(amount, lang)}`;
  const count = (value: number) => (value < 0 ? t("pricing.compare.unlimited") : localNumber(value, lang));
  const planLines = (plan: SubscriptionPlan) => [
    `${t("pricing.compare.resumes")}: ${count(plan.limits.maxResumes)}`,
    `${t("pricing.compare.aiRequests")}: ${count(plan.limits.maxAiRequests)}`,
    `${t("pricing.compare.pdf")}: ${t(plan.limits.watermarkPdf ? "pricing.compare.pdfFree" : "pricing.compare.pdfPremium")}`,
    ...(plan.limits.premiumTemplates ? [t("pricing.compare.templates")] : []),
    ...(plan.limits.atsChecker ? [t("pricing.compare.ats")] : []),
    ...(plan.limits.coverLetters ? [t("pricing.compare.coverLetters")] : []),
  ];
  const passPrices = premiumPlan
    ? [premiumPlan.priceWeekly ?? 0, premiumPlan.priceMonthly, premiumPlan.priceYearly].filter((price) => price > 0)
    : [];
  const planCards =
    freePlan && premiumPlan && passPrices.length
      ? [
          { plan: freePlan, name: t("pricing.free"), text: t("landing.pricingFreeText"), price: taka(0), featured: false },
          {
            plan: premiumPlan,
            name: t("pricing.premium"),
            text: t("landing.pricingPremiumText"),
            price: t("landing.pricingFrom", { price: taka(Math.min(...passPrices)) }),
            featured: true,
          },
        ]
      : [];

  return (
    <>
      <SEO
        title={t("landing.seoTitle")}
        description={t("landing.seoDescription")}
        jsonLd={[
          organizationLd(headerFooterContent.socialLinks),
          websiteLd(lang),
          webPageLd({
            name: t("landing.seoTitle"),
            description: t("landing.seoDescription"),
            path: lp("/"),
            lang,
            image: { src: HERO_SAMPLE.src, width: HERO_SAMPLE.width, height: HERO_SAMPLE.height, caption: t("landing.heroImageAlt") },
          }),
          webApplicationLd(lang),
          faqLd(faqs),
        ]}
      />

      <section className="overflow-hidden border-b border-border bg-gradient-to-b from-blue-50/80 to-background dark:from-blue-950/30">
        <div className="container mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300">{t("landing.badge")}</p>
            <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              <HeroTitle title={heroTitle} accent={t("landing.heroAccent")} />
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{heroSubtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link to="/register">
                  {heroCTA}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="bg-background" asChild>
                <Link to={lp("/templates")}>{heroCTASecondary}</Link>
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {(t("landing.heroTrust", { returnObjects: true }) as string[]).map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* A real CV from the builder with two of its AI tools beside it */}
          <div className="relative mx-auto w-full max-w-md pb-20 sm:pb-16 lg:max-w-none lg:pl-8">
            {/* Above the fold: load eagerly with high priority; explicit size prevents layout shift */}
            <img
              src={HERO_SAMPLE.src}
              srcSet={sampleSrcSet(HERO_SAMPLE.src)}
              sizes="(min-width: 1024px) 528px, (min-width: 480px) 448px, 92vw"
              width={HERO_SAMPLE.width}
              height={HERO_SAMPLE.height}
              alt={t("landing.heroImageAlt")}
              fetchPriority="high"
              decoding="async"
              className="h-auto w-full rounded-xl border border-border bg-white shadow-2xl shadow-slate-900/15 dark:shadow-black/50"
            />
            <div className="absolute -right-3 top-[38%] hidden items-center gap-3 rounded-xl border border-border bg-background p-3 pr-4 shadow-lg sm:flex min-[1360px]:-right-6">
              <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" className="stroke-secondary" />
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3.5" strokeLinecap="round" pathLength="100" strokeDasharray="82 100" className="stroke-emerald-500" />
              </svg>
              <div className="text-xs">
                <p className="text-muted">{t("landing.heroDemo.scoreLabel")} · {t("landing.heroDemo.scoreNote")}</p>
                <p className="text-lg font-bold leading-tight">{localNumber(82, lang)}/{localNumber(100, lang)}</p>
                <p className="text-muted">{t("landing.heroDemo.scoreHint")}</p>
              </div>
            </div>
            <dl className="absolute bottom-0 left-3 right-3 rounded-xl border border-border bg-background p-4 text-sm shadow-xl sm:left-6 sm:right-6 lg:-left-4 lg:right-16">
              <dt className="text-xs text-muted">{t("landing.heroDemo.before")}</dt>
              <dd className="mt-0.5 text-muted">{t("landing.heroDemo.beforeText")}</dd>
              <dt className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${iconClass}`}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {t("landing.heroDemo.after")}
              </dt>
              <dd className="mt-0.5 font-medium">{t("landing.heroDemo.afterText")}</dd>
            </dl>
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <ul className="container mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 lg:grid-cols-4">
          {facts.map((fact) => (
            <li key={fact.label}>
              <p className="text-3xl font-bold tracking-tight">{fact.value}</p>
              <p className="mt-1 text-sm text-muted">{fact.label}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="samples-heading">
        <div className="container mx-auto max-w-7xl px-4">
          <SectionHeading id="samples-heading" title={t("landing.samplesTitle")} text={t("landing.samplesText")} />
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {SAMPLES.map(({ key, slug }) => {
              const sample = GUIDE_SAMPLES[key];
              return (
                <li key={key} className="group relative flex flex-col">
                  <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm transition-shadow group-hover:shadow-lg">
                    <img
                      src={sample.src}
                      srcSet={sampleSrcSet(sample.src)}
                      sizes="(min-width: 1024px) 296px, 46vw"
                      width={sample.width}
                      height={sample.height}
                      alt={t(`guides.samples.${key}`)}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[15/16] w-full object-cover object-top"
                    />
                  </div>
                  <h3 className="mt-4 font-semibold">
                    {/* The link covers the whole card, but its text is only the format's name */}
                    <Link to={lp(`/${slug}`)} className="after:absolute after:inset-0 hover:text-primary dark:hover:text-blue-400">
                      {t(`landing.samples.${key}.title`)}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-muted">{t(`landing.samples.${key}.text`)}</p>
                  <a
                    href={sample.pdf}
                    download
                    aria-label={`${t("landing.samplesPdf")}: ${t(`landing.samples.${key}.title`)}`}
                    className={`relative mt-auto inline-flex items-center gap-1.5 self-start pb-1 pt-3 text-sm ${linkClass}`}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {t("landing.samplesPdf")}
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="mt-10">
            <Link to={lp("/templates")} className={`inline-flex items-center gap-1.5 ${linkClass}`}>
              {t("landing.samplesAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 py-16 md:py-24" aria-labelledby="how-heading">
        <div className="container mx-auto max-w-7xl px-4">
          <SectionHeading id="how-heading" title={t("landing.howTitle")} text={t("landing.howText")} />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {(t("landing.steps", { returnObjects: true }) as Array<{ title: string; text: string }>).map((step, index) => {
              const Icon = stepIcons[index] ?? ClipboardList;
              return (
                <li key={step.title} className="border-t-2 border-primary! pt-5">
                  <Icon className={`h-6 w-6 ${iconClass}`} aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-semibold">
                    {localNumber(index + 1, lang)}. {step.title}
                  </h3>
                  <p className="mt-2 text-muted">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="features-heading">
        <div className="container mx-auto max-w-7xl px-4">
          <SectionHeading id="features-heading" title={t("landing.featuresTitle")} text={t("landing.featuresText")} />
          {/* The 1px gaps over a border-coloured background draw the lines between cells */}
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
            {featureKeys.map((key, index) => {
              const Icon = featureIcons[index];
              return (
                <div key={key} className="bg-background p-7">
                  <Icon className={`h-6 w-6 ${iconClass}`} aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-semibold">{t(`landing.features.${key}.title`)}</h3>
                  <p className="mt-2 text-muted">{t(`landing.features.${key}.text`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 py-16 md:py-24" aria-labelledby="bd-heading">
        <div className="container mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading id="bd-heading" title={t("landing.bdTitle")} text={t("landing.bdText")} />
            {formatGuide && (
              <p className="mt-6">
                <Link to={lp(`/${formatGuide.slug}`)} className={`inline-flex items-center gap-1.5 ${linkClass}`}>
                  {formatGuide[lang].h1} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </p>
            )}
          </div>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-background px-6">
            {points.map((point) => (
              <li key={point} className="flex gap-3 py-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="tools-heading">
        <div className="container mx-auto max-w-7xl px-4">
          <SectionHeading id="tools-heading" title={t("landing.toolsTitle")} text={t("landing.toolsText")} />
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {toolPages.map(({ guide, Icon }) => (
              <li key={guide.slug} className="relative rounded-2xl border border-border p-6 transition hover:border-primary! hover:shadow-md">
                <Icon className={`h-6 w-6 ${iconClass}`} aria-hidden="true" />
                <h3 className="mt-4 font-semibold">
                  {/* The link covers the whole card, but its text is only the page's name */}
                  <Link to={lp(`/${guide.slug}`)} className="after:absolute after:inset-0 after:rounded-2xl hover:text-primary dark:hover:text-blue-400">
                    {guide[lang].h1}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{guide[lang].description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 py-16 md:py-24" aria-labelledby="pricing-heading">
        <div className="container mx-auto max-w-7xl px-4">
          <SectionHeading id="pricing-heading" title={t("landing.pricingTitle")} text={t("landing.pricingText")} />
          {planCards.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {planCards.map(({ plan, name, text, price, featured }) => (
                <div key={plan.slug} className={`flex flex-col rounded-2xl border bg-background p-7 ${featured ? "border-primary! shadow-lg" : "border-border"}`}>
                  <h3 className="text-lg font-semibold">{name}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                  <p className="mt-5 text-4xl font-bold tracking-tight">{price}</p>
                  <ul className="mb-7 mt-6 space-y-3 text-sm">
                    {planLines(plan).map((line) => (
                      <li key={line} className="flex gap-2.5">
                        <Check className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant={featured ? "default" : "outline"} size="lg" className="mt-auto" asChild>
                    <Link to={featured ? lp("/pricing") : "/register"}>{featured ? t("landing.toolsPricing") : heroCTA}</Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
          {planCards.length === 0 && (
            <p className="mt-6">
              <Link to={lp("/pricing")} className={linkClass}>{t("landing.toolsPricing")}</Link>
            </p>
          )}
        </div>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="what-heading">
        <div className="container mx-auto grid max-w-7xl gap-6 px-4 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <SectionHeading id="what-heading" title={t("landing.whatTitle")} />
          <div className="space-y-5 text-lg leading-relaxed text-muted">
            {(t("landing.whatText", { returnObjects: true }) as string[]).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 py-16 md:py-24" aria-labelledby="guides-heading">
        <div className="container mx-auto max-w-7xl px-4">
          <SectionHeading id="guides-heading" title={t("landing.guidesTitle")} text={t("landing.guidesText")} />
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {GUIDE_GROUPS.map(({ key, guides }) => (
              <div key={key}>
                <h3 className="font-semibold">{t(`landing.guideGroups.${key}`)}</h3>
                <ul className="mt-3 divide-y divide-border border-y border-border">
                  {guides.map((guide) => (
                    <li key={guide.slug}>
                      <Link to={lp(`/${guide.slug}`)} className="flex items-center justify-between gap-3 py-3 text-sm transition-colors hover:text-primary dark:hover:text-blue-400">
                        <span>{guide[lang].h1}</span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {latestPosts.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold tracking-tight">{t("guides.latestPosts")}</h2>
              <ul className={`mt-6 grid gap-5 ${latestPosts.length === 1 ? "" : latestPosts.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
                {latestPosts.map((post) => (
                  <li key={post._id} className="relative rounded-2xl border border-border bg-background p-6 transition hover:border-primary! hover:shadow-md">
                    <h3 className="font-semibold">
                      <Link to={lp(`/blog/${post.slug}`)} className="after:absolute after:inset-0 after:rounded-2xl hover:text-primary dark:hover:text-blue-400">{post.title}</Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-10">
            <Link to={lp("/blog")} className={`inline-flex items-center gap-1.5 ${linkClass}`}>
              {t("guides.hubTitle")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="faq-heading">
        <div className="container mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <SectionHeading id="faq-heading" title={t("landing.faqTitle")} text={t("landing.faqText")} />
            <p className="mt-4">
              <Link to={lp("/contact")} className={linkClass}>{t("landing.faqContact")}</Link>
            </p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {faqs.map((faq, index) => (
              <details key={faq.q} className="group" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="-mt-1 pb-5 text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto max-w-7xl px-4 pb-16 md:pb-24" aria-labelledby="final-heading">
        <div className="flex flex-col gap-8 rounded-2xl bg-slate-900 px-6 py-12 text-white dark:bg-slate-800 md:flex-row md:items-center md:justify-between md:px-12 md:py-14">
          <div className="max-w-xl">
            <h2 id="final-heading" className="text-balance text-3xl font-bold tracking-tight md:text-4xl">{t("landing.finalTitle")}</h2>
            <p className="mt-3 text-lg text-slate-300">{t("landing.finalText")}</p>
          </div>
          <Button size="lg" className="shrink-0 bg-white text-slate-900 hover:bg-slate-200" asChild>
            <Link to="/register">
              {heroCTA}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
