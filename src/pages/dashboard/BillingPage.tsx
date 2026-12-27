import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Gift, KeyRound, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextField } from "@/components/editor/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckoutPanel } from "@/components/billing/CheckoutPanel";
import { MyPayments } from "@/components/billing/MyPayments";
import api, { getErrorMessage } from "@/lib/api";
import { useAuthStore, type User } from "@/store/authStore";
import { useToast } from "@/components/ui/toast";
import { yearlySaving } from "@/lib/productText";
import { cn, taka } from "@/lib/utils";
import type { SubscriptionPlan } from "@/types";
import { daysLeft, localNumber, ME_KEY, TRIAL_KEY, useStartTrial, useTrial } from "@/lib/trial";
import { forgetCheckout, reportReturnedCheckout, trackEvent } from "@/lib/analytics";
import { useQueryClient } from "@tanstack/react-query";
import { useMyPayments } from "@/lib/myPayments";
import { useSessionState } from "@/lib/sessionState";

type Cycle = "weekly" | "monthly" | "yearly";
const CYCLES: readonly string[] = ["weekly", "monthly", "yearly"];

/** The pass and coupon chosen so far, kept in this tab: the page may reload while people are in their wallet app. */
const NO_CHOICE: { cycle: Cycle | null; coupon: string } = { cycle: null, coupon: "" };

export default function BillingPage() {
  const { t, i18n } = useTranslation();
  const { user, setUser } = useAuthStore();
  const toast = useToast();
  const queryClient = useQueryClient();
  const trial = useTrial();
  const startTrial = useStartTrial();
  const [choice, setChoice] = useSessionState("billing-choice", NO_CHOICE);
  const { cycle, coupon: couponCode } = choice;
  const [couponOpen, setCouponOpen] = useState(Boolean(couponCode));
  const [code, setCode] = useState("");
  const [params, setParams] = useSearchParams();
  const paymentResult = params.get("payment");

  // The pricing page links here with ?pass=yearly. Used once, so a later choice survives a reload.
  const linkedPass = params.get("pass");
  useEffect(() => {
    if (!linkedPass) return;
    if (CYCLES.includes(linkedPass)) setChoice((previous) => ({ ...previous, cycle: linkedPass as Cycle }));
    setParams(
      (previous) => {
        previous.delete("pass");
        return previous;
      },
      { replace: true }
    );
  }, [linkedPass, setChoice, setParams]);

  const [paidHere, setPaidHere] = useState(false);
  const [payAgain, setPayAgain] = useState(false);
  // With a payment waiting, paying again is almost always a mistake: show that one first
  const { data: payments } = useMyPayments();
  const waiting = Boolean(payments?.some((payment) => payment.status === "pending" && payment.provider !== "sslcommerz"));
  // The status bar on other pages links to #payments, which the router doesn't scroll to by itself
  const { hash, key: visit } = useLocation();
  const cameForPayments = hash === "#payments";
  // Once the list is first it stays first, so it doesn't jump away while they watch it change
  const [wasWaiting, setWasWaiting] = useState(false);
  if (waiting && !wasWaiting) setWasWaiting(true);
  const paymentsFirst = (cameForPayments || waiting || wasWaiting) && !paidHere;
  const paymentsReady = Boolean(payments) && !trial.isPending;
  useEffect(() => {
    if (cameForPayments && paymentsReady) document.getElementById("payments")?.scrollIntoView();
  }, [cameForPayments, paymentsReady, visit]);
  const foldCheckout = waiting && !paidHere && !payAgain;

  // Card payments come back here from the gateway: report a paid checkout to Google Ads once
  useEffect(() => {
    if (paymentResult === "success") reportReturnedCheckout();
    else if (paymentResult === "failed" || paymentResult === "cancelled") forgetCheckout();
  }, [paymentResult]);

  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => (await api.get("/payments/plans")).data.data as SubscriptionPlan[],
  });
  const premiumPlan = plans?.find((p) => p.slug === "premium");

  // Passes on offer; the 7-day one only when it has a price (Admin -> Plans)
  const passes = premiumPlan
    ? ([
        ...((premiumPlan.priceWeekly ?? 0) > 0 ? [{ cycle: "weekly" as const, price: premiumPlan.priceWeekly! }] : []),
        { cycle: "monthly" as const, price: premiumPlan.priceMonthly },
        { cycle: "yearly" as const, price: premiumPlan.priceYearly },
      ] satisfies Array<{ cycle: Cycle; price: number }>)
    : [];
  const selected = passes.find((pass) => pass.cycle === cycle) ?? passes[0];

  const redeem = useMutation({
    mutationFn: async () =>
      (await api.post("/payments/redeem", { code })).data as { message: string; data: { subscription: User["subscription"] } },
    onSuccess: ({ message, data }) => {
      setUser({ subscription: data.subscription });
      queryClient.invalidateQueries({ queryKey: TRIAL_KEY });
      queryClient.invalidateQueries({ queryKey: ME_KEY });
      trackEvent("code_redeem");
      toast.add(message, "success");
      setCode("");
    },
    onError: (error) => toast.add(getErrorMessage(error, t("billing.redeemFailed")), "error"),
  });

  const isPremium = user?.subscription?.plan === "premium";
  const onTrial = isPremium && user?.subscription?.status === "trial";
  const num = (value: number) => localNumber(value, i18n.language);
  const left = daysLeft(user?.subscription?.expiresAt);
  const trialDays = num(trial.data?.days ?? 0);
  const dateOf = (iso: string) => new Date(iso).toLocaleDateString(i18n.language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium" });
  const saving = yearlySaving(premiumPlan);
  // Paid Premium with an end date can be extended early; days are added after the end date
  const canBuy = !isPremium || onTrial || Boolean(user?.subscription?.expiresAt);

  const beginTrial = () =>
    startTrial.mutate(undefined, {
      onSuccess: () => {
        trackEvent("trial_start");
        toast.add(t("trial.started", { days: trialDays }), "success");
      },
      onError: (error) => toast.add(getErrorMessage(error, t("trial.failed")), "error"),
    });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">{t("billing.title")}</h1>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">{t("billing.currentPlan")}</p>
              <p className="text-xl font-bold">
                {onTrial ? t("trial.active") : isPremium ? t("dashboardNav.premium") : t("dashboardNav.free")}
              </p>
              {isPremium && user?.subscription?.expiresAt && (
                <p className="text-sm font-medium text-primary">{t("trial.daysLeft", { count: left, n: num(left) })}</p>
              )}
            </div>
            <Badge variant={isPremium ? "premium" : "secondary"}>
              {t(`billing.status.${user?.subscription?.status || "active"}`, { defaultValue: user?.subscription?.status || "active" })}
            </Badge>
          </div>
          {isPremium && user?.subscription?.expiresAt && (
            <p className="mt-2 text-sm text-muted">
              {onTrial ? t("trial.endsOn", { date: dateOf(user.subscription.expiresAt) }) : t("billing.endsOn", { date: dateOf(user.subscription.expiresAt) })}
            </p>
          )}
        </CardContent>
      </Card>

      {!isPremium && trial.data?.available && premiumPlan && (
        <Card className="border-green-300 bg-green-50/60 dark:border-green-900 dark:bg-green-950/20">
          <CardContent className="space-y-3 pt-6">
            <div className="flex items-start gap-3">
              <Gift className="mt-0.5 h-6 w-6 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
              <div>
                <h2 className="text-lg font-semibold">{t("trial.cardTitle", { days: trialDays })}</h2>
                <p className="mt-1 text-sm text-muted">{t("trial.cardText", { ai: num(premiumPlan.limits.maxAiRequests) })}</p>
              </div>
            </div>
            <Button variant="gradient" className="w-full sm:w-auto" onClick={beginTrial} disabled={startTrial.isPending}>
              {startTrial.isPending ? t("trial.starting") : t("trial.start", { days: trialDays })}
            </Button>
            <p className="text-xs text-muted">{t("trial.noPayment")}</p>
          </CardContent>
        </Card>
      )}
      {!isPremium && trial.data?.reason === "unverified" && (trial.data.days ?? 0) > 0 && (
        <p className="rounded-lg border border-border p-3 text-sm text-muted">{t("trial.unverified")}</p>
      )}

      {paymentsFirst && <MyPayments />}

      {foldCheckout && canBuy && (
        <Button variant="outline" className="h-auto min-h-10 whitespace-normal" onClick={() => setPayAgain(true)}>
          {t("billing.payAgain")}
        </Button>
      )}

      {canBuy && !foldCheckout && premiumPlan && selected && (
        <Card className="border-primary!">
          <CardHeader>
            <CardTitle>{onTrial ? t("trial.keepTitle") : isPremium ? t("billing.extendTitle") : t("billing.upgradeTitle")}</CardTitle>
            <p className="text-sm text-muted">{t("billing.passNote")}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t("billing.passTitle")}>
              {passes.map((pass) => {
                const active = pass.cycle === selected.cycle;
                return (
                  <button
                    key={pass.cycle}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setChoice((previous) => ({ ...previous, cycle: pass.cycle }))}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-colors",
                      active ? "border-primary bg-primary/10 ring-1 ring-primary" : "border-border hover:border-primary/50"
                    )}
                  >
                    <span className="block text-sm text-muted">{t(`billing.pass.${pass.cycle}`)}</span>
                    <span className="block text-2xl font-bold">{taka(pass.price, i18n.language)}</span>
                    {pass.cycle === "yearly" && saving > 0 && (
                      <span className="text-xs font-medium text-green-700 dark:text-green-400">{t("billing.yearlySaving", { percent: num(saving) })}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {couponOpen ? (
              <TextField
                label={t("billing.coupon")}
                value={couponCode}
                onChange={(coupon) => setChoice((previous) => ({ ...previous, coupon }))}
                autoCapitalize="characters"
                autoComplete="off"
              />
            ) : (
              <button type="button" className="min-h-11 text-sm text-primary underline underline-offset-2 sm:min-h-0" onClick={() => setCouponOpen(true)}>
                {t("billing.haveCoupon")}
              </button>
            )}

            <CheckoutPanel
              item={{
                planSlug: "premium",
                billingCycle: selected.cycle,
                couponCode: couponCode.trim() || undefined,
                label: `Premium ${selected.cycle} pass`,
                title: t("billing.premiumPass", { length: t(`billing.pass.${selected.cycle}`) }),
                amount: selected.price,
              }}
              onSubmitted={() => setPaidHere(true)}
            />
          </CardContent>
        </Card>
      )}

      {!paymentsFirst && <MyPayments />}

      <Card>
        <CardContent className="space-y-3 pt-6">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <div>
              <h2 className="font-semibold">{t("billing.redeemTitle")}</h2>
              <p className="text-sm text-muted">{t("billing.redeemText")}</p>
            </div>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (code.trim()) redeem.mutate();
            }}
          >
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder={t("billing.redeemPlaceholder")}
              aria-label={t("billing.redeemTitle")}
              autoCapitalize="characters"
              className="min-w-0 flex-1 font-mono uppercase"
            />
            <Button type="submit" variant="outline" disabled={redeem.isPending || !code.trim()}>
              {t("billing.redeem")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <div className="flex items-start gap-3">
            <ShoppingBag className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <div>
              <h2 className="font-semibold">{t("billing.extrasTitle")}</h2>
              <p className="text-sm text-muted">{t("billing.extrasText")}</p>
            </div>
          </div>
          <Button variant="outline" asChild>
            <Link to="/dashboard/shop">{t("billing.extrasLink")}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
