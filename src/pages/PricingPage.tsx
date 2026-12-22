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
import type { SubscriptionPlan } from "@/types";
import { useHydrated } from "@/lib/useHydrated";
import { useLang } from "@/lib/useLang";
import { breadcrumbLd, faqLd, pricingLd } from "@/lib/jsonld";
import { localNumber, useTrial } from "@/lib/trial";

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
  const pricingTitle = (pricingContent?.title as string) || t("pricing.title");
  const pricingSubtitle = (pricingContent?.subtitle as string) || t("pricing.subtitle");
  const pricingBadge = (pricingContent?.badge as string) || t("pricing.badge");
  const pricingFooter = (pricingContent?.footer as string) || t("pricing.footer");

  const faqs = t("pricing.faqs", { returnObjects: true }) as Array<{ q: string; a: string }>;

  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const { data } = await api.get("/payments/plans");
      return data.data as SubscriptionPlan[];
    },
  });

  return (
    <>
      <SEO
        title={t("pricing.seoTitle")}
        description={t("pricing.seoDescription")}
        jsonLd={[
          breadcrumbLd([{ name: t("nav.home"), path: lp("/") }, { name: t("nav.pricing"), path: lp("/pricing") }]),
          ...(plans?.length ? [pricingLd(plans, lang)] : []),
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
        </div>
      </section>
    </>
  );
}
