import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Check, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/seo/SEO";
import api from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { usePageContent } from "@/context/PageContentContext";
import type { Product, SubscriptionPlan } from "@/types";
import { useHydrated } from "@/lib/useHydrated";
import { useLang } from "@/lib/useLang";
import { breadcrumbLd, faqLd, pricingLd } from "@/lib/jsonld";
import { localNumber, useTrial } from "@/lib/trial";
import { getGuide } from "@/content/guides";

// Stock text older admin screens saved into the CMS without anyone choosing it. It replaced the
// keyworded H1 on the live page, so it is ignored (same rule as the home page hero).
const STOCK_PRICING_TEXT = new Set([
  "Simple, Transparent Pricing",
  "Choose the plan that works best for you. All plans include access to our AI-powered resume builder.",
  "Flexible pricing for every stage",
]);
const cmsText = (value: unknown) =>
  typeof value === "string" && value.trim() && !STOCK_PRICING_TEXT.has(value.trim()) ? value : undefined;

// The guide that explains each kind of one-time extra
const EXTRA_GUIDE: Partial<Record<Product["kind"], string>> = {
  pdf_credits: "cv-maker-without-watermark",
  ai_credits: "ai-interview-practice",
  screening_credits: "cv-screening-for-employers",
};
const RELATED_GUIDES = ["cv-maker-without-watermark", "cv-writing-service-bangladesh", "ai-ats-checker", "ai-cover-letter-generator"];

export default function PricingPage() {
  const { t } = useTranslation();
  const [yearly, setYearly] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useHydrated();
  const { lang, lp } = useLang();
  const currentPlan = hydrated ? user?.subscription?.plan ?? null : null;
  // Prerendered HTML is the signed-out version, which offers the trial
  const signedIn = hydrated && isAuthenticated;
  const trial = useTrial(signedIn);
  const { getPageContent } = usePageContent();
  const pricingContent = getPageContent("pricing");

  // Dynamic content from admin
  const pricingTitle = cmsText(pricingContent?.title) || t("pricing.title");
  const pricingSubtitle = cmsText(pricingContent?.subtitle) || t("pricing.subtitle");
  const pricingBadge = cmsText(pricingContent?.badge) || t("pricing.badge");
  const pricingFooter = (pricingContent?.footer as string) || t("pricing.footer");

  const faqs = t("pricing.faqs", { returnObjects: true }) as Array<{ q: string; a: string }>;

  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const { data } = await api.get("/payments/plans");
      return data.data as SubscriptionPlan[];
    },
  });
  // One-time extras (same query as the dashboard's Extras page). The build embeds both lists
  // (scripts/prerender.mjs), so the static page already shows every price.
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get("/payments/products")).data.data as Product[],
  });

  const freePlan = plans?.find((plan) => plan.slug === "free");
  const premiumPlan = plans?.find((plan) => plan.slug === "premium");

  // Title and description quote the lowest Premium price when it is known and still fits
  const passPrices = premiumPlan
    ? [premiumPlan.priceWeekly ?? 0, premiumPlan.priceMonthly, premiumPlan.priceYearly].filter((price) => price > 0)
    : [];
  const fromPrice = passPrices.length ? localNumber(Math.min(...passPrices), lang) : "";
  const pricedTitle = fromPrice ? t("pricing.seoTitleFrom", { price: fromPrice }) : "";
  const pricedDescription = fromPrice ? t("pricing.seoDescriptionFrom", { price: fromPrice }) : "";
  const seoTitle = pricedTitle && pricedTitle.length <= 60 ? pricedTitle : t("pricing.seoTitle");
  const seoDescription = pricedDescription && pricedDescription.length <= 155 ? pricedDescription : t("pricing.seoDescription");

  const count = (value: number) => (value < 0 ? t("pricing.compare.unlimited") : localNumber(value, lang));
  const included = (on: boolean) => (on ? t("pricing.compare.yes") : t("pricing.compare.no"));
  const pdfLine = (plan: SubscriptionPlan) => (plan.limits.watermarkPdf ? t("pricing.compare.pdfFree") : t("pricing.compare.pdfPremium"));
  const compareRows =
    freePlan && premiumPlan
      ? [
          { label: t("pricing.compare.resumes"), free: count(freePlan.limits.maxResumes), premium: count(premiumPlan.limits.maxResumes) },
          { label: t("pricing.compare.aiRequests"), free: count(freePlan.limits.maxAiRequests), premium: count(premiumPlan.limits.maxAiRequests) },
          { label: t("pricing.compare.pdf"), free: pdfLine(freePlan), premium: pdfLine(premiumPlan) },
          { label: t("pricing.compare.templates"), free: included(freePlan.limits.premiumTemplates), premium: included(premiumPlan.limits.premiumTemplates) },
          { label: t("pricing.compare.ats"), free: included(freePlan.limits.atsChecker), premium: included(premiumPlan.limits.atsChecker) },
          { label: t("pricing.compare.coverLetters"), free: included(freePlan.limits.coverLetters), premium: included(premiumPlan.limits.coverLetters) },
        ]
      : [];

  const productDetail = (product: Product) =>
    product.kind === "service"
      ? product.deliveryDays
        ? t("shop.delivery", { n: localNumber(product.deliveryDays, lang) })
        : ""
      : product.validDays
        ? t("shop.validFor", { n: localNumber(product.validDays, lang) })
        : t("shop.noExpiry");
  const relatedGuides = RELATED_GUIDES.map((slug) => getGuide(slug)).filter((guide) => guide !== undefined);

  return (
    <>
      <SEO
        title={seoTitle}
        description={seoDescription}
        jsonLd={[
          breadcrumbLd([{ name: t("nav.home"), path: lp("/") }, { name: t("nav.pricing"), path: lp("/pricing") }]),
          ...(plans?.length ? [pricingLd(plans, lang, products)] : []),
          faqLd(faqs),
        ]}
      />
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center mb-12">
            <Badge variant="premium" className="mb-4 inline-flex items-center gap-2">
              <Star className="h-3.5 w-3.5" />
              {pricingBadge}
            </Badge>
            <h1 className="text-4xl font-bold mb-4">{pricingTitle}</h1>
            <p className="text-muted text-lg">{pricingSubtitle}</p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <span className={!yearly ? "font-medium" : "text-muted"}>{t("pricing.monthly")}</span>
              <button
                type="button"
                role="switch"
                aria-checked={yearly}
                aria-label={t("pricing.yearlyToggle")}
                onClick={() => setYearly(!yearly)}
                className={`relative w-12 h-6 rounded-full transition-colors ${yearly ? "bg-primary" : "bg-secondary"}`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${yearly ? "left-7" : "left-1"}`}
                />
              </button>
              <span className={yearly ? "font-medium" : "text-muted"}>
                {t("pricing.yearly")} <Badge variant="success" className="ml-1">{t("pricing.save")}</Badge>
              </span>
            </div>
          </div>

          {/* Plan names are h3 (CardTitle); this keeps the outline h1 > h2 > h3 */}
          <h2 className="sr-only">{t("pricing.plansHeading")}</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {plans?.map((plan) => {
              const isCurrentPlan = currentPlan === plan.slug;
              const trialDays = plan.slug === "premium" ? plan.trialDays ?? 0 : 0;
              const days = localNumber(trialDays, lang);
              // Signed-out visitors can always get it (one per new account); signed-in users only if unused
              const offerTrial = trialDays > 0 && !isCurrentPlan && (!signedIn || trial.data?.available === true);
              return (
                <Card
                  key={plan.slug}
                  className={cn(
                    "relative overflow-hidden transition-all",
                    isCurrentPlan
                      ? "border-primary bg-primary/5 shadow-[0_20px_80px_-40px_rgba(59,130,246,0.7)] md:scale-[1.02]"
                      : plan.slug === "premium"
                        ? "border-primary/60 shadow-lg"
                        : ""
                  )}
                >
                  {isCurrentPlan && (
                    <div className="absolute right-4 top-4">
                      <Badge variant="premium">{t("pricing.currentPlan")}</Badge>
                    </div>
                  )}
                  {!isCurrentPlan && trialDays > 0 && (
                    <div className="absolute right-4 top-4">
                      <Badge variant="success">{t("trial.badge", { days })}</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <p className="text-4xl font-bold mt-4">
                      {formatCurrency(yearly ? plan.priceYearly : plan.priceMonthly)}
                      <span className="text-sm font-normal text-muted">
                        {yearly ? t("pricing.perYear") : t("pricing.perMonth")}
                      </span>
                    </p>
                    {plan.slug === "premium" && (plan.priceWeekly ?? 0) > 0 && (
                      <p className="mt-2 text-sm text-muted">
                        {t("pricing.passes", {
                          weekly: formatCurrency(plan.priceWeekly ?? 0),
                          monthly: formatCurrency(plan.priceMonthly),
                          yearly: formatCurrency(plan.priceYearly),
                        })}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-green-500 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {isCurrentPlan ? (
                      <Button variant="secondary" className="w-full" disabled>
                        {t("pricing.currentPlan")}
                      </Button>
                    ) : offerTrial ? (
                      <>
                        <Button variant="gradient" className="w-full" asChild>
                          <Link to={signedIn ? "/dashboard/billing?trial=1" : "/register?trial=1"}>{t("trial.start", { days })}</Link>
                        </Button>
                        <p className="mt-2 text-center text-xs text-muted">{t("trial.noPayment")}</p>
                      </>
                    ) : (
                      <Button
                        variant={plan.slug === "premium" ? "gradient" : "outline"}
                        className="w-full"
                        asChild
                      >
                        <Link to={plan.slug === "free" ? "/register" : "/dashboard/billing"}>
                          {plan.slug === "free" ? t("pricing.getStarted") : t("pricing.upgrade")}
                        </Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <p className="text-center text-sm text-muted mt-12">
            {pricingFooter}
          </p>

          {/* Built from the plan limits the server enforces, so the table cannot drift from them */}
          {compareRows.length > 0 && (
            <section className="mx-auto mt-16 max-w-3xl" aria-labelledby="pricing-compare">
              <h2 id="pricing-compare" className="text-center text-3xl font-bold">{t("pricing.compareTitle")}</h2>
              <div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-background">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="p-4 font-semibold">{t("pricing.compare.feature")}</th>
                      <th scope="col" className="p-4 font-semibold">{t("pricing.free")}</th>
                      <th scope="col" className="p-4 font-semibold">{t("pricing.premium")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {compareRows.map((row) => (
                      <tr key={row.label}>
                        <th scope="row" className="p-4 font-medium">{row.label}</th>
                        <td className="p-4 text-muted">{row.free}</td>
                        <td className="p-4 text-muted">{row.premium}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* One-time extras from Admin -> Products, each linked to the page that explains it */}
          {!!products?.length && (
            <section className="mx-auto mt-16 max-w-5xl" aria-labelledby="pricing-extras">
              <h2 id="pricing-extras" className="text-center text-3xl font-bold">{t("pricing.extrasTitle")}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{t("pricing.extrasText")}</p>
              <ul className="mt-8 grid gap-4 md:grid-cols-2">
                {products.map((product) => {
                  const guide = getGuide(EXTRA_GUIDE[product.kind] ?? "");
                  const detail = productDetail(product);
                  return (
                    <li key={product.slug} className="flex flex-col rounded-2xl border border-border bg-background p-5">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="shrink-0 text-lg font-bold">{formatCurrency(product.price, product.currency)}</p>
                      </div>
                      <p className="mt-1 text-sm text-muted">{product.description}</p>
                      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
                      {guide && (
                        <p className="mt-3 text-sm">
                          <span className="text-muted">{t("pricing.extrasLearn")}: </span>
                          <Link to={lp(`/${guide.slug}`)} className="text-primary underline underline-offset-2 dark:text-blue-400">
                            {guide[lang].h1}
                          </Link>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Answers the questions people search before paying (free or not, payment, refunds) */}
          <section className="mx-auto mt-16 max-w-3xl" aria-labelledby="pricing-faq">
            <h2 id="pricing-faq" className="text-center text-3xl font-bold">{t("landing.faqTitle")}</h2>
            <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-background">
              {faqs.map((faq) => (
                <details key={faq.q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {faq.q}
                    <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <p className="mt-2 text-muted">{faq.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-4 text-center text-sm text-muted">
              <Link to={lp("/refund-policy")} className="text-primary underline underline-offset-2 dark:text-blue-400">{t("footer.refunds")}</Link>
              {" · "}
              <Link to={lp("/templates")} className="text-primary underline underline-offset-2 dark:text-blue-400">{t("guides.browseTemplates")}</Link>
              {" · "}
              <Link to={lp("/contact")} className="text-primary underline underline-offset-2 dark:text-blue-400">{t("nav.contact")}</Link>
            </p>
          </section>

          {relatedGuides.length > 0 && (
            <section className="mx-auto mt-16 max-w-3xl" aria-labelledby="pricing-related">
              <h2 id="pricing-related" className="text-center text-2xl font-bold">{t("pricing.relatedTitle")}</h2>
              <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-background">
                {relatedGuides.map((guide) => (
                  <li key={guide.slug}>
                    <Link to={lp(`/${guide.slug}`)} className="flex items-center justify-between gap-3 p-4 transition-colors hover:text-primary">
                      <span>{guide[lang].h1}</span>
                      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </section>
    </>
  );
}
