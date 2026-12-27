import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Check, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/seo/SEO";
import { HowPayingWorks } from "@/components/billing/HowPayingWorks";
import { ChoiceRow, PassHelper } from "@/components/billing/PassHelper";
import { PdfCompare } from "@/components/billing/PdfCompare";
import api from "@/lib/api";
import { authLink } from "@/lib/nextPath";
import { CustomerReviews } from "@/components/reviews/CustomerReviews";
import { planPasses, planText, productText, walletList, yearlySaving, type PassCycle } from "@/lib/productText";
import { usePublicConfig } from "@/lib/publicConfig";
import { cn, taka } from "@/lib/utils";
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
// Saved when cards were planned: there is no card payment, and people came to checkout expecting one
const CARD_TEXT = /sslcommerz|bangladeshi card/i;
const cmsText = (value: unknown) =>
  typeof value === "string" && value.trim() && !STOCK_PRICING_TEXT.has(value.trim()) && !CARD_TEXT.test(value) ? value : undefined;

// The guide that explains each kind of one-time extra
const EXTRA_GUIDE: Partial<Record<Product["kind"], string>> = {
  pdf_credits: "cv-maker-without-watermark",
  ai_credits: "ai-interview-practice",
  screening_credits: "cv-screening-for-employers",
};
const RELATED_GUIDES = ["cv-maker-without-watermark", "cv-writing-service-bangladesh", "ai-ats-checker", "ai-cover-letter-generator"];

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-sm">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function PricingPage() {
  const { t } = useTranslation();
  const [cycle, setCycle] = useState<PassCycle | null>(null);
  const { user, isAuthenticated } = useAuthStore();
  const hydrated = useHydrated();
  const { lang, lp } = useLang();
  const currentPlan = hydrated ? user?.subscription?.plan ?? null : null;
  // Prerendered HTML is the signed-out version, which offers the trial
  const signedIn = hydrated && isAuthenticated;
  const trial = useTrial(signedIn);
  const { wallets } = usePublicConfig();
  const { getPageContent } = usePageContent();
  const pricingContent = getPageContent("pricing");

  // Dynamic content from admin
  const pricingTitle = cmsText(pricingContent?.title) || t("pricing.title");
  const pricingSubtitle = cmsText(pricingContent?.subtitle) || t("pricing.subtitle");
  const pricingBadge = cmsText(pricingContent?.badge) || t("pricing.badge");
  // Once checkout says which wallets are switched on, name exactly those
  const paymentLine = !wallets
    ? cmsText(pricingContent?.footer) || t("pricing.footer")
    : wallets.length
      ? t("pricing.payWith", { wallets: walletList(t, wallets) })
      : t("billing.noMethods");

  const { data: plans, isError: plansFailed, refetch: retryPlans } = useQuery({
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
  const freeText = freePlan && planText(freePlan, lang);
  const premiumText = premiumPlan && planText(premiumPlan, lang);
  const passes = planPasses(premiumPlan);
  // The shortest pass to start with, as on the Billing page: nobody is steered to the dearest one
  const selected = passes.find((pass) => pass.cycle === cycle) ?? passes[0];
  const saving = yearlySaving(premiumPlan);
  const pdfCredit = products?.find((product) => product.kind === "pdf_credits" && product.quantity === 1 && product.price > 0);

  const isPremium = currentPlan === "premium";
  const trialDays = premiumPlan?.trialDays ?? 0;
  const days = localNumber(trialDays, lang);
  // Signed-out visitors can always get it (one per new account); signed-in users only if unused
  const offerTrial = trialDays > 0 && !isPremium && (!signedIn || trial.data?.available === true);
  // Premium with an end date can be extended early; Premium without one never needs a pass
  const canBuy = !isPremium || Boolean(user?.subscription?.expiresAt);
  const startPath = signedIn ? "/dashboard" : "/register";
  const trialPath = signedIn ? "/dashboard/billing?trial=1" : authLink("/register", { trial: true });
  const buyPath = (page: string) => (signedIn ? page : authLink("/register", { next: page }));

  // Questions whose answer quotes a price or a length are left out while that isn't on sale
  const weekly = passes.find((pass) => pass.cycle === "weekly");
  const answerable: Record<string, boolean> = {
    trial: trialDays > 0,
    onePdf: Boolean(pdfCredit),
    cheaper: Boolean(pdfCredit && weekly),
  };
  const faqs = (
    t("pricing.faqs", {
      checking: t("billing.paymentStatus.pending"),
      returnObjects: true,
      days,
      wallets: walletList(t, wallets),
      pdfPrice: pdfCredit ? taka(pdfCredit.price, lang) : "",
      weekPrice: weekly ? taka(weekly.price, lang) : "",
    }) as Array<{ id: string; q: string; a: string }>
  ).filter((faq) => answerable[faq.id] ?? true);

  // Title and description quote the lowest Premium price when it is known and still fits
  const fromPrice = passes.length ? localNumber(Math.min(...passes.map((pass) => pass.price)), lang) : "";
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

  /** "about ৳7 a day", so passes of very different lengths can be compared */
  const perDay = (price: number, length: number) => {
    const amount = Math.round(price / length);
    return amount > 0 ? t("pricing.perDay", { price: taka(amount, lang) }) : "";
  };

  return (
    <>
      <SEO
        title={seoTitle}
        description={seoDescription}
        jsonLd={[
          breadcrumbLd([{ name: t("nav.home"), path: lp("/") }, { name: t("nav.pricing"), path: lp("/pricing") }]),
          ...(plans?.length
            ? [
                pricingLd(
                  plans.map((plan) => ({ ...plan, ...planText(plan, lang) })),
                  lang,
                  products?.map((product) => ({ ...product, ...productText(product, lang) }))
                ),
              ]
            : []),
          faqLd(faqs),
        ]}
      />
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <Badge variant="premium" className="mb-4 inline-flex items-center gap-2">
              <Star className="h-3.5 w-3.5" aria-hidden="true" />
              {pricingBadge}
            </Badge>
            <h1 className="text-4xl font-bold mb-4">{pricingTitle}</h1>
            <p className="text-muted text-lg">{pricingSubtitle}</p>
          </div>

          {/* Plan names are h3 (CardTitle); this keeps the outline h1 > h2 > h3 */}
          <h2 className="sr-only">{t("pricing.plansHeading")}</h2>
          {plansFailed && !plans ? (
            <div className="mx-auto max-w-md space-y-3 text-center" role="alert">
              <p>{t("pricing.loadFailed")}</p>
              <Button variant="outline" className="h-11" onClick={() => void retryPlans()}>{t("billing.retry")}</Button>
            </div>
          ) : (
            <div className="mx-auto grid max-w-5xl items-start gap-6 md:grid-cols-2 md:gap-8">
              {!plans && (
                <>
                  <Skeleton className="h-96 rounded-xl" />
                  <Skeleton className="h-96 rounded-xl" />
                </>
              )}
              {freePlan && freeText && (
                <Card className={cn(currentPlan === "free" && "border-primary!")}>
                  <CardHeader>
                    <CardTitle>{freeText.name}</CardTitle>
                    <CardDescription>{freeText.description}</CardDescription>
                    <p className="pt-3 text-4xl font-bold">
                      {taka(0, lang)} <span className="text-sm font-normal text-muted">{t("pricing.noTimeLimit")}</span>
                    </p>
                    <p className="text-sm text-muted">{t("pricing.freeNoPayment")}</p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {currentPlan === "free" ? (
                      <Button variant="secondary" className="h-11 w-full" disabled>
                        {t("pricing.currentPlan")}
                      </Button>
                    ) : (
                      <Button variant="outline" className="h-11 w-full" asChild>
                        <Link to={startPath}>{signedIn ? t("nav.dashboard") : t("pricing.getStarted")}</Link>
                      </Button>
                    )}
                    <Bullets items={freeText.bullets} />
                    {!signedIn && (
                      <p className="text-sm">
                        <Link to={lp("/try")} className="inline-block py-1 text-primary underline underline-offset-2 dark:text-blue-400">
                          {t("pricing.tryNoAccount")}
                        </Link>
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {premiumPlan && premiumText && (
                <Card className={cn("relative border-primary!", !isPremium && "shadow-lg")}>
                  {(isPremium || offerTrial) && (
                    <div className="absolute right-4 top-4">
                      {isPremium ? <Badge variant="premium">{t("pricing.currentPlan")}</Badge> : <Badge variant="success">{t("trial.badge", { days })}</Badge>}
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="pr-32">{premiumText.name}</CardTitle>
                    <CardDescription>{premiumText.description}</CardDescription>
                    {selected && (
                      <>
                        <p className="pt-3 text-4xl font-bold" aria-live="polite">
                          {taka(selected.price, lang)}{" "}
                          <span className="text-sm font-normal text-muted">
                            {t("pricing.forLength", { length: t(`billing.pass.${selected.cycle}`) })}
                          </span>
                        </p>
                        <p className="text-sm font-medium">{t("pricing.onePayment")}</p>
                      </>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {selected && (
                      <fieldset>
                        <legend className="mb-2 text-sm font-medium">{t("pricing.choosePass")}</legend>
                        <div className="grid gap-2">
                          {passes.map((pass) => (
                            <ChoiceRow key={pass.cycle} name="pass" checked={pass.cycle === selected.cycle} onChange={() => setCycle(pass.cycle)}>
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium">{t(`billing.pass.${pass.cycle}`)}</span>
                                <span className="block text-xs">{perDay(pass.price, pass.days)}</span>
                                {pass.cycle === "yearly" && saving > 0 && (
                                  <span className="block text-xs font-medium text-green-800 dark:text-green-400">
                                    {t("pricing.saving", { percent: localNumber(saving, lang) })}
                                  </span>
                                )}
                              </span>
                              <span className="shrink-0 text-base font-bold tabular-nums">{taka(pass.price, lang)}</span>
                            </ChoiceRow>
                          ))}
                        </div>
                      </fieldset>
                    )}

                    <div className="space-y-3">
                      {offerTrial && (
                        <div>
                          <Button variant="gradient" className="h-11 w-full" asChild>
                            <Link to={trialPath}>{t("trial.start", { days })}</Link>
                          </Button>
                          <p className="mt-2 text-center text-xs text-muted">{t("trial.noPayment")}</p>
                        </div>
                      )}
                      {canBuy && selected && (
                        <div>
                          <Button variant={offerTrial ? "outline" : "gradient"} className="h-11 w-full" asChild>
                            <Link to={buyPath(`/dashboard/billing?pass=${selected.cycle}`)}>
                              {t("pricing.buyPass", { length: t(`billing.pass.${selected.cycle}`), price: taka(selected.price, lang) })}
                            </Link>
                          </Button>
                          {(isPremium || !signedIn) && (
                            <p className="mt-2 text-center text-xs text-muted">{isPremium ? t("pricing.addsDays") : t("pricing.buyNote")}</p>
                          )}
                        </div>
                      )}
                    </div>
                    <Bullets items={premiumText.bullets} />
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <p className="mt-8 text-center text-sm text-muted">
            {paymentLine}
            {" · "}
            <a href="#how-paying-works" className="inline-block py-1 text-primary underline underline-offset-2 dark:text-blue-400">
              {t("pricing.howPayingLink")}
            </a>
          </p>

          {freePlan && passes.length > 0 && (
            <PassHelper
              className="mx-auto mt-16 max-w-3xl"
              free={freePlan}
              passes={passes}
              trialDays={offerTrial ? trialDays : 0}
              pdf={pdfCredit}
              startPath={startPath}
              trialPath={trialPath}
              buyPath={buyPath}
              lineHref="#free-pdf"
            />
          )}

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

          <PdfCompare id="free-pdf" className="mx-auto mt-16 max-w-3xl" />

          {/* One-time extras from Admin -> Products, each linked to the page that explains it */}
          {!!products?.length && (
            <section className="mx-auto mt-16 max-w-5xl" aria-labelledby="pricing-extras">
              <h2 id="pricing-extras" className="text-center text-3xl font-bold">{t("pricing.extrasTitle")}</h2>
              <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{t("pricing.extrasText")}</p>
              <ul className="mt-8 grid gap-4 md:grid-cols-2">
                {products.map((product) => {
                  const guide = getGuide(EXTRA_GUIDE[product.kind] ?? "");
                  const detail = productDetail(product);
                  const { name, description } = productText(product, lang);
                  return (
                    <li key={product.slug} className="flex flex-col rounded-2xl border border-border bg-background p-5">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-semibold">{name}</h3>
                        <p className="shrink-0 text-lg font-bold">{taka(product.price, lang)}</p>
                      </div>
                      <p className="mt-1 text-sm text-muted">{description}</p>
                      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
                      {guide && (
                        <p className="mt-3 text-sm">
                          <span className="text-muted">{t("pricing.extrasLearn")}: </span>
                          <Link to={lp(`/${guide.slug}`)} className="text-primary underline underline-offset-2 dark:text-blue-400">
                            {guide[lang].h1}
                          </Link>
                        </p>
                      )}
                      <Button variant="outline" className="mt-4 h-11 self-start" asChild>
                        <Link to={buyPath(`/dashboard/shop?item=${product.slug}`)}>
                          {t("pricing.buyExtra", { price: taka(product.price, lang) })}
                          <span className="sr-only">: {name}</span>
                        </Link>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <HowPayingWorks id="how-paying-works" className="mx-auto mt-16 max-w-5xl" />

          <CustomerReviews className="mx-auto mt-16 max-w-5xl" />

          {/* Answers the questions people search before paying (free or not, payment, refunds) */}
          <section className="mx-auto mt-16 max-w-3xl" aria-labelledby="pricing-faq">
            <h2 id="pricing-faq" className="text-center text-3xl font-bold">{t("landing.faqTitle")}</h2>
            <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-background">
              {faqs.map((faq) => (
                <details key={faq.id} className="group p-5">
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
