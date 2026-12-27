import { useDeferredValue, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/seo/SEO";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";
import { TemplateThumb } from "@/components/resume/TemplateThumb";
import { templateStyle } from "@/components/resume/templates";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { Template } from "@/types";
import { useLang } from "@/lib/useLang";
import { useHydrated } from "@/lib/useHydrated";
import { breadcrumbLd } from "@/lib/jsonld";
import type { Lang } from "@/lib/i18nRouting";
import { sampleContent } from "@/lib/resume/sampleContent";
import { categoryLabel, templateText } from "@/lib/templateText";
import { localNumber } from "@/lib/trial";
import { cn } from "@/lib/utils";

/**
 * Pictures in public/templates that show the design they are named after. The others there
 * (modern-ats, classic, bd-gov... and fallback) are generic shapes, so those cards get a sketch.
 */
const PICTURES = new Set([
  "executive-elegance",
  "boardroom-classic",
  "career-timeline",
  "project-manager",
  "management-consultant",
  "swiss-professional",
  "research-scholar",
  "design-lead",
  "corporate-blue",
  "banking-finance",
  "medical-professional",
  "software-engineer",
]);

// Same values on every render, so the memoised thumbnails don't redraw
const NO_THEME: Record<string, string> = {};
const DEFAULT_ORDER: string[] = [];

/** The top of a page drawn with bars in the template's own layout and colour, as an image address. */
const sketch = (template: Template): string => {
  const style = templateStyle(template.slug);
  const accent = template.defaultTheme?.accentColor || style.accent;
  const bold = style.layout === "bold";
  const bd = style.layout === "bd";
  const centered = style.align === "center" && !bd;
  const strokes = (color: string, width: number, d: string) => `<path stroke="${color}" stroke-width="${width}" d="${d}"/>`;
  const bar = (x: number, y: number, w: number) => `M${Math.round(x)} ${y}h${Math.round(w)}`;
  const headerBar = (y: number, w: number) => bar(centered ? (340 - w) / 2 : 26, y, w);
  const columns = style.layout === "sidebar" ? [[26, 86], [126, 188]] : [[26, 288]];
  const inSections = (draw: (x: number, y: number, w: number) => string) =>
    columns.flatMap(([x, w]) => [94, 156, 218].map((y) => draw(x, y, w))).join("");

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 272"><path fill="#fff" d="M0 0h340v272H0z"/>`,
    bold ? strokes(accent, 74, "M0 37h340") : "",
    strokes(bold ? "#fff" : "#1f2937", 12, headerBar(30, 130)),
    strokes(bold ? "#ffffffbf" : accent, 6, headerBar(45, 86)),
    strokes(bold ? "#ffffff80" : "#94a3b8", 5, headerBar(57, 176)),
    // The Bangladeshi format has a photo, a line under the header and shaded headings
    bd ? strokes(`${accent}33`, 44, bar(278, 44, 36)) + strokes(accent, 2, bar(26, 76, 288)) : "",
    bd ? strokes(`${accent}26`, 12, inSections(bar)) : strokes(accent, 1.5, inSections((x, y, w) => bar(x, y + 7, w))),
    strokes("#1f2937", 6, inSections((x, y, w) => bar(bd ? x + 6 : x, y, w * 0.34))),
    strokes("#cbd5e1", 5, inSections((x, y, w) => bar(x, y + 17, w) + bar(x, y + 27, w * 0.9) + bar(x, y + 37, w * 0.7))),
    "</svg>",
  ].join("");
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

interface PillOption<T extends string> {
  value: T;
  label: ReactNode;
  count?: string;
  disabled?: boolean;
}

/** A row of toggle buttons where one is always on. */
function Pills<T extends string>({ label, options, value, onChange }: { label: string; options: PillOption<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
            option.value === value ? "border-primary! bg-primary text-white" : "enabled:hover:bg-secondary"
          )}
        >
          {option.label}
          {option.count && <span className={cn("font-normal", option.value === value ? "text-white" : "text-muted")}>({option.count})</span>}
        </button>
      ))}
    </div>
  );
}

const PRICES = ["all", "free", "premium"] as const;
type Price = (typeof PRICES)[number];

const EXAMPLE_LANGS: PillOption<Lang>[] = [
  { value: "en", label: <span lang="en">English</span> },
  // System Bangla font, so English pages don't download the Bangla one for this word (see index.css)
  { value: "bn", label: <span lang="bn" className="font-bn-system">বাংলা</span> },
];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const { pathname } = useLocation();
  const hydrated = useHydrated();
  const { user, isAuthenticated: authed } = useAuthStore();
  const isAuthenticated = hydrated && authed;
  // The same component renders inside the dashboard, which has its own noindex head
  const isPublic = !pathname.startsWith("/dashboard");

  const { data: templates, isLoading, refetch } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const { data } = await api.get("/templates");
      return data.data as Template[];
    },
  });

  const [price, setPrice] = useState<Price>("all");
  const [category, setCategory] = useState("all");
  // The example CV follows the page's language until the visitor picks one
  const [pickedLang, setPickedLang] = useState<Lang>();
  const exampleLang = pickedLang ?? lang;
  // Deferred: the button answers at once, then the thumbnails already drawn are redrawn
  const thumbLang = useDeferredValue(exampleLang);

  const isFreeUser = Boolean(isAuthenticated && user?.subscription?.plan === "free");

  const all = templates ?? [];
  const hasPrice = (template: Template, value: Price) => value === "all" || template.isPremium === (value === "premium");
  const hasCategory = (template: Template, value: string) => value === "all" || template.category === value;
  const visible = all.filter((template) => hasPrice(template, price) && hasCategory(template, category));
  // Each count allows for the other filter, and a button that would show nothing can't be pressed
  const pill = <T extends string>(value: T, label: string, matches: number): PillOption<T> => ({
    value,
    label,
    count: localNumber(matches, lang),
    disabled: matches === 0,
  });
  const priceLabels: Record<Price, string> = { all: t("templatesPage.all"), free: t("pricing.free"), premium: t("pricing.premium") };
  const priceOptions = PRICES.map((value) =>
    pill(value, priceLabels[value], all.filter((template) => hasPrice(template, value) && hasCategory(template, category)).length)
  );
  const categoryOptions = ["all", ...new Set(all.map((template) => template.category))].map((value) =>
    pill(
      value,
      value === "all" ? t("templatesPage.allStyles") : categoryLabel(value, lang),
      all.filter((template) => hasPrice(template, price) && hasCategory(template, value)).length
    )
  );

  // Without an account the choice opens the try-it page, which needs none
  const hrefFor = (template: Template) =>
    `${isAuthenticated ? "/dashboard/resumes/new" : lp("/try")}?template=${encodeURIComponent(template.slug)}`;

  return (
    <>
      {isPublic && (
        <SEO
          title={t("templatesPage.seoTitle")}
          description={t("templatesPage.seoDescription")}
          jsonLd={breadcrumbLd([{ name: t("nav.home"), path: lp("/") }, { name: t("nav.templates"), path: lp("/templates") }])}
        />
      )}
      <section className="py-10 md:py-14">
        <div className="container mx-auto px-4">
          <h1 className="mb-3 text-center text-3xl font-bold">{t("templatesPage.title")}</h1>
          <p className="mx-auto max-w-2xl text-center text-muted">{t("templatesPage.intro")}</p>
          {isPublic && <p className="mx-auto mt-2 max-w-2xl text-center font-medium">{t("templatesPage.tryNote")}</p>}

          {isFreeUser && (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-primary/30! bg-gradient-to-r from-blue-50 to-violet-50 px-5 py-4 dark:from-blue-950/30 dark:to-violet-950/30 sm:flex-row">
              <div>
                <p className="font-semibold">{t("templatesPage.upgradeTitle")}</p>
                <p className="text-sm text-muted">{t("templatesPage.upgradeText")}</p>
              </div>
              <Button variant="gradient" onClick={() => navigate("/dashboard/billing")}>{t("pricing.upgrade")}</Button>
            </div>
          )}

          {isLoading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} className="overflow-hidden">
                  <Skeleton className="mb-4 aspect-[5/4] w-full" />
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </SkeletonCard>
              ))}
            </div>
          ) : !templates ? (
            <div className="mt-8 text-center">
              <p role="alert" className="mb-4">{t("common.error")}</p>
              <Button variant="outline" className="h-11" onClick={() => void refetch()}>{t("common.retry")}</Button>
            </div>
          ) : (
            <>
              <div className="mt-8 space-y-3">
                <Pills label={t("templatesPage.priceFilter")} options={priceOptions} value={price} onChange={setPrice} />
                <Pills label={t("templatesPage.styleFilter")} options={categoryOptions} value={category} onChange={setCategory} />
              </div>
              <div className="mb-6 mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="text-sm">
                  <p role="status" className="font-medium">
                    {t("templatesPage.showing", { count: visible.length, n: localNumber(visible.length, lang) })}
                  </p>
                  <p className="mt-1 text-muted">{t("templatesPage.exampleNote")}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="text-sm text-muted" aria-hidden>{t("templatesPage.exampleLang")}</span>
                  <Pills label={t("templatesPage.exampleLang")} options={EXAMPLE_LANGS} value={exampleLang} onChange={setPickedLang} />
                </div>
              </div>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((template) => {
                  const text = templateText(template, lang);
                  const picture = PICTURES.has(template.slug);

                  return (
                    <li key={template._id}>
                      <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
                        <div className="relative aspect-[5/4] overflow-hidden border-b bg-white">
                          {/* In the static page, and behind the live thumbnail, which has no text for screen readers */}
                          <img
                            src={picture ? `/templates/${template.slug}.svg` : sketch(template)}
                            alt={t("templatesPage.previewAlt", { name: text.name })}
                            width={picture ? 800 : 340}
                            height={picture ? 520 : 272}
                            // The files show a page on a wide background: zoom in until the page fills the box
                            className={cn("h-full w-full object-cover", picture && "origin-[50%_16%] scale-[1.93]")}
                            loading="lazy"
                          />
                          {hydrated && (
                            <TemplateThumb
                              slug={template.slug}
                              content={sampleContent(thumbLang)}
                              theme={template.defaultTheme ?? NO_THEME}
                              sectionOrder={DEFAULT_ORDER}
                              language={thumbLang}
                              className="absolute inset-0 aspect-auto h-full bg-transparent"
                              placeholder={null}
                            />
                          )}
                          <span className="absolute bottom-2 right-2 rounded bg-slate-900/80 px-2 py-0.5 text-xs text-white">{t("templatesPage.example")}</span>
                        </div>
                        <CardContent className="flex flex-1 flex-col pt-4">
                          <div className="mb-1 flex items-start justify-between gap-2">
                            <h2 className="font-semibold">{text.name}</h2>
                            <Badge variant={template.isPremium ? "premium" : "success"} className="shrink-0">
                              {template.isPremium ? t("pricing.premium") : t("pricing.free")}
                            </Badge>
                          </div>
                          <p className="mb-3 text-sm text-muted">{text.description}</p>
                          <div className="mb-4 mt-auto flex flex-wrap items-center gap-2">
                            <Badge variant="outline">{text.category}</Badge>
                            {template.isPremium && (
                              <span className="text-sm font-medium">{t(isAuthenticated ? "templatesPage.premiumNote" : "templatesPage.trialNote")}</span>
                            )}
                          </div>
                          {template.locked ? (
                            <Button variant="outline" className="h-11 w-full" disabled>
                              <Lock className="h-4 w-4" />
                              {t("templatesPage.premiumOnly")}
                            </Button>
                          ) : (
                            <Button variant="gradient" className="h-11 w-full" asChild>
                              <Link to={hrefFor(template)}>
                                {t("templatesPage.use")}
                                <span className="sr-only">: {text.name}</span>
                              </Link>
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
