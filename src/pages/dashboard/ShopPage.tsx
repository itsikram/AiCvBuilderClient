import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Briefcase, FileCheck2, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutPanel } from "@/components/billing/CheckoutPanel";
import { MyPayments } from "@/components/billing/MyPayments";
import api from "@/lib/api";
import { useMyPayments } from "@/lib/myPayments";
import { productText } from "@/lib/productText";
import { taka } from "@/lib/utils";
import { localNumber } from "@/lib/trial";
import { useAuthStore } from "@/store/authStore";
import type { Product, Resume } from "@/types";

const ICONS: Record<Product["kind"], typeof Sparkles> = {
  pdf_credits: FileCheck2,
  ai_credits: Sparkles,
  screening_credits: Briefcase,
  service: UserCheck,
};

/** Extras: credit packs and expert services bought once, without Premium. */
export default function ShopPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const [params, setParams] = useSearchParams();
  // The open product stays in the address (?item=...): links from the pricing page open it, and a
  // reload after visiting the wallet app keeps it open
  const selected = params.get("item");
  const setSelected = (slug: string | null) =>
    setParams(
      (previous) => {
        if (slug) previous.set("item", slug);
        else previous.delete("item");
        return previous;
      },
      { replace: true, preventScrollReset: true }
    );
  /** The product just paid for: its panel keeps showing the payment until it is closed */
  const [paid, setPaid] = useState<string | null>(null);
  const { data: payments } = useMyPayments();
  const [payAgain, setPayAgain] = useState<string | null>(null);
  /** The payment that was being checked while its product was open: the result shows in the same place */
  const [watched, setWatched] = useState<string | null>(null);
  // After a reload the open product would show an empty payment form again, as if nothing had been sent
  const openPayment = (slug: string) =>
    paid === slug || payAgain === slug
      ? undefined
      : payments?.find((payment) => payment.provider !== "sslcommerz" && payment.productSlug === slug && (payment.status === "pending" || payment._id === watched));
  const checking = selected ? openPayment(selected) : undefined;
  if (checking && checking._id !== watched) setWatched(checking._id);
  const [notes, setNotes] = useState("");
  const [resumeId, setResumeId] = useState("");
  const num = (n: number) => localNumber(n, i18n.language);

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get("/payments/products")).data.data as Product[],
  });
  const { data: resumes } = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => (await api.get("/resumes")).data.data as Resume[],
  });

  const groups: Array<{ id: string; title: string; items: Product[] }> = [
    { id: "credits", title: t("shop.creditsTitle"), items: products?.filter((p) => p.kind === "pdf_credits" || p.kind === "ai_credits") ?? [] },
    { id: "services", title: t("shop.servicesTitle"), items: products?.filter((p) => p.kind === "service") ?? [] },
    { id: "employers", title: t("shop.employersTitle"), items: products?.filter((p) => p.kind === "screening_credits") ?? [] },
  ];
  const credits = user?.credits;

  // Opened from a link: bring the chosen product into view once the list has loaded
  const [linked] = useState(selected);
  const loaded = Boolean(products);
  useEffect(() => {
    if (linked && loaded) document.getElementById(`product-${linked}`)?.scrollIntoView({ block: "center" });
  }, [linked, loaded]);

  const detail = (product: Product) =>
    product.kind === "service"
      ? product.deliveryDays
        ? t("shop.delivery", { n: num(product.deliveryDays) })
        : ""
      : product.validDays
        ? t("shop.validFor", { n: num(product.validDays) })
        : t("shop.noExpiry");

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("shop.title")}</h1>
          <p className="text-muted">{t("shop.subtitle")}</p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/dashboard/orders">{t("shop.myOrders")}</Link>
        </Button>
      </div>

      {credits && (credits.pdf > 0 || credits.ai > 0 || credits.screening > 0) && (
        <p className="rounded-lg border border-border bg-secondary/40 p-3 text-sm">
          {t("shop.yourCredits", { pdf: num(credits.pdf), ai: num(credits.ai), screening: num(credits.screening) })}
        </p>
      )}

      {isLoading && <Skeleton className="h-40 w-full" />}

      {groups
        .filter((group) => group.items.length)
        .map((group) => (
          <section key={group.id} className="space-y-3" aria-labelledby={`shop-${group.id}`}>
            <h2 id={`shop-${group.id}`} className="text-lg font-semibold">
              {group.title}
            </h2>
            {group.id === "employers" && (
              <p className="text-sm text-muted">
                {t("shop.employersText")}{" "}
                <Link to="/dashboard/screening" className="text-primary hover:underline">
                  {t("shop.openScreening")}
                </Link>
              </p>
            )}
            <div className="grid gap-4">
              {group.items.map((product) => {
                const Icon = ICONS[product.kind];
                const open = selected === product.slug;
                const payment = open ? openPayment(product.slug) : undefined;
                const service = product.kind === "service";
                const text = productText(product, i18n.language);
                return (
                  <Card key={product.slug} id={`product-${product.slug}`} className={open ? "border-primary!" : undefined}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                          <div>
                            <CardTitle className="text-base">{text.name}</CardTitle>
                            <p className="mt-1 text-sm text-muted">{text.description}</p>
                            {detail(product) && <p className="mt-1 text-xs text-muted">{detail(product)}</p>}
                          </div>
                        </div>
                        <p className="shrink-0 text-xl font-bold">{taka(product.price, i18n.language)}</p>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {!open ? (
                        <Button
                          variant={service ? "outline" : "gradient"}
                          onClick={() => {
                            setSelected(product.slug);
                            setNotes("");
                            setResumeId("");
                            setPaid(null);
                            setPayAgain(null);
                            setWatched(null);
                          }}
                        >
                          {t("shop.buy")}
                        </Button>
                      ) : payment ? (
                        <div className="space-y-3">
                          <p className="text-sm" role="status">
                            {payment.status === "pending"
                              ? t("billing.waiting")
                              : payment.status === "completed"
                                ? t("billing.approvedTitle")
                                : payment.declineReason
                                  ? t("billing.declinedBecause", { reason: payment.declineReason })
                                  : t("billing.declinedHelp")}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button variant="outline" size="sm" onClick={() => setPayAgain(product.slug)}>
                              {payment.status === "failed" ? t("billing.tryAgain") : t("billing.submitAnother")}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                              {t("common.close")}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {service && paid !== product.slug && (
                            <div className="space-y-3">
                              <label className="block text-sm font-medium" htmlFor={`notes-${product.slug}`}>
                                {t("shop.notesLabel")}
                              </label>
                              <textarea
                                id={`notes-${product.slug}`}
                                value={notes}
                                onChange={(event) => setNotes(event.target.value)}
                                placeholder={t("shop.notesPlaceholder")}
                                rows={4}
                                maxLength={4000}
                                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
                              />
                              <label className="block text-sm font-medium" htmlFor={`cv-${product.slug}`}>
                                {t("shop.resumeLabel")}
                              </label>
                              <select
                                id={`cv-${product.slug}`}
                                value={resumeId}
                                onChange={(event) => setResumeId(event.target.value)}
                                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-base sm:text-sm"
                              >
                                <option value="">{t("shop.noResume")}</option>
                                {resumes?.map((resume) => (
                                  <option key={resume._id} value={resume._id}>
                                    {resume.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                          <CheckoutPanel
                            item={{ productSlug: product.slug, orderNotes: notes || undefined, resumeId: resumeId || undefined, label: product.name, title: text.name, amount: product.price }}
                            disabled={service && !notes.trim() && !resumeId}
                            onSubmitted={() => setPaid(product.slug)}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelected(null);
                              setPaid(null);
                              setPayAgain(null);
                            }}
                          >
                            {paid === product.slug ? t("common.close") : t("common.cancel")}
                          </Button>
                        </>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}

      <MyPayments />
    </div>
  );
}
