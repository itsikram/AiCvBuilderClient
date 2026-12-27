import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CheckCircle2, CreditCard, Send, XCircle } from "lucide-react";
import { BuyerPromise } from "@/components/billing/BuyerPromise";
import { PaymentSteps } from "@/components/billing/PaymentSteps";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import { TextField } from "@/components/editor/fields";
import { useToast } from "@/components/ui/toast";
import api, { getErrorCode, getErrorMessage } from "@/lib/api";
import { rememberCheckout, trackEvent, trackPurchase } from "@/lib/analytics";
import { useMyPayments } from "@/lib/myPayments";
import { MY_PAYMENTS_KEY, paymentDetailProblem, WALLETS, type CheckoutMethods, type MyPayment, type PaymentProvider } from "@/lib/payments";
import { toAsciiDigits } from "@/lib/phone";
import { useSessionState } from "@/lib/sessionState";
import { localNumber } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import { cn, taka } from "@/lib/utils";

/** What is being bought: a Premium pass, or a one-time product. */
export interface CheckoutItem {
  planSlug?: string;
  billingCycle?: "weekly" | "monthly" | "yearly";
  couponCode?: string;
  productSlug?: string;
  /** Services: what the customer needs, and the CV it is about */
  orderNotes?: string;
  resumeId?: string;
  /** For analytics: the item's name and price */
  label: string;
  amount: number;
  /** The item's name in the page's language, repeated on the submit button */
  title: string;
}

/** What someone has typed so far. */
interface Draft {
  provider: PaymentProvider | null;
  senderNumber: string;
  transactionId: string;
}
const EMPTY_DRAFT: Draft = { provider: null, senderNumber: "", transactionId: "" };

interface Submitted {
  paymentId: string;
  transactionId: string;
  amount: number;
}

/** The price after the coupon, from the server: people send exactly what this says. */
function useCheckoutPrice({ planSlug, billingCycle, couponCode, amount }: CheckoutItem) {
  const [coupon, setCoupon] = useState(couponCode);
  useEffect(() => {
    const timer = setTimeout(() => setCoupon(couponCode), 500);
    return () => clearTimeout(timer);
  }, [couponCode]);

  const { data, isFetching, isError, isPaused, refetch } = useQuery({
    queryKey: ["checkout-price", planSlug, billingCycle, coupon],
    queryFn: async () =>
      (await api.get("/payments/calculate", { params: { planSlug, billingCycle, couponCode: coupon } })).data.data as { amount: number; discount: number },
    enabled: Boolean(coupon && planSlug),
    staleTime: 60_000,
  });
  const active = Boolean(couponCode && planSlug);
  return {
    amount: active && data ? data.amount : amount,
    discounted: active && Boolean(data && data.discount > 0),
    /** The coupon is still being checked, so the amount may change */
    checking: active && (coupon !== couponCode || isFetching),
    rejected: active && coupon === couponCode && !isFetching && data?.discount === 0,
    /** Not known, on a weak connection or offline: the price shown may be wrong, so nobody should pay it yet */
    failed: active && coupon === couponCode && !isFetching && (isError || isPaused) && !data,
    retry: () => void refetch(),
  };
}

/** "about 25 minutes" or "about 3 hours", from the server's measured minutes. */
function useDuration() {
  const { t, i18n } = useTranslation();
  return (minutes: number) => {
    const [unit, count] = minutes < 90 ? (["minutes", Math.max(5, Math.ceil(minutes / 5) * 5)] as const) : (["hours", Math.round(minutes / 60)] as const);
    return t(`billing.duration.${unit}`, { n: localNumber(count, i18n.language) });
  };
}

/**
 * Pays by bKash, Nagad or Rocket: send the money to the number shown, then submit the transaction
 * ID for an admin to check (Admin -> Payments). Cards appear only when SSLCommerz is set up.
 */
export function CheckoutPanel({ item, disabled, onSubmitted }: { item: CheckoutItem; disabled?: boolean; onSubmitted?: () => void }) {
  const { t, i18n } = useTranslation();
  const { lp } = useLang();
  const toast = useToast();
  const queryClient = useQueryClient();
  const duration = useDuration();
  const money = (amount: number) => taka(amount, i18n.language);
  // Paying means leaving for the wallet app, and phones often reload the page on the way back
  const [draft, setDraft] = useSessionState<Draft>(`checkout-${item.productSlug ?? "premium"}`, EMPTY_DRAFT);
  const { provider: chosen, senderNumber, transactionId } = draft;
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { data: payments } = useMyPayments();

  const { data: checkout, isLoading, isError, refetch } = useQuery({
    queryKey: ["payment-methods"],
    queryFn: async () => (await api.get("/payments/methods")).data.data as CheckoutMethods,
  });
  const price = useCheckoutPrice(item);

  const options: PaymentProvider[] = [...(checkout?.methods.map((m) => m.method) ?? []), ...(checkout?.card ? (["sslcommerz"] as const) : [])];
  const provider = chosen && options.includes(chosen) ? chosen : options[0];
  const wallet = checkout?.methods.find((m) => m.method === provider);

  const { label, planSlug, billingCycle, couponCode, productSlug, orderNotes, resumeId } = item;
  const purchase = { planSlug, billingCycle, couponCode, productSlug, orderNotes, resumeId };
  const begin = () =>
    trackEvent("begin_checkout", { currency: "BDT", value: price.amount, items: [{ item_name: label }], payment_type: provider });

  const cardMutation = useMutation({
    mutationFn: async () => {
      begin();
      return (await api.post("/payments/sslcommerz", purchase)).data.data as { gatewayUrl: string; transactionId?: string };
    },
    onSuccess: (data) => {
      // The Google Ads Purchase conversion is sent when the gateway returns to the billing page
      if (data.transactionId) rememberCheckout(data.transactionId, price.amount);
      window.location.href = data.gatewayUrl;
    },
    onError: (error: unknown) => toast.add(getErrorMessage(error, t("billing.failed")), "error"),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      begin();
      return (await api.post("/payments/manual", { ...purchase, method: provider, senderNumber, transactionId, shownAmount: price.amount })).data.data as Submitted;
    },
    onSuccess: (data) => {
      trackEvent("purchase_request", { currency: "BDT", value: data.amount, item_name: label, payment_type: provider });
      // Counted when the payment is submitted (an admin then checks the transaction ID)
      trackPurchase({ value: data.amount, transactionId: data.paymentId });
      toast.add(t("billing.submitted"), "success");
      // A declined payment sent again is the same one: don't show its old result until the list has reloaded
      queryClient.setQueriesData<MyPayment[]>({ queryKey: MY_PAYMENTS_KEY }, (list) =>
        list?.map((entry) => (entry.transactionId === data.transactionId ? { ...entry, status: "pending", declineReason: undefined } : entry))
      );
      setSubmitted(data);
      setDraft((previous) => ({ ...EMPTY_DRAFT, provider: previous.provider }));
      queryClient.invalidateQueries({ queryKey: MY_PAYMENTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      onSubmitted?.();
    },
    onError: (error: unknown) => {
      const code = getErrorCode(error);
      setProblem(code ? t(`billing.problem.${code}`, { defaultValue: getErrorMessage(error, t("billing.submitFailed")) }) : getErrorMessage(error, t("billing.submitFailed")));
      // The server may have saved it although its reply was lost: then show that instead of an open payment form
      queryClient.invalidateQueries({ queryKey: MY_PAYMENTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  // A failed refresh, for example on the way back from the wallet app, must not take the open form away
  if (isError && !checkout) {
    return (
      <div className="space-y-3 rounded-lg border border-border p-4 text-sm">
        <p>{t("billing.methodsFailed")}</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          {t("billing.retry")}
        </Button>
      </div>
    );
  }
  if (!provider) {
    return (
      <p className="rounded-lg border border-border p-4 text-sm text-muted">
        {t("billing.noMethods")}{" "}
        <Link to={lp("/contact")} className="text-primary hover:underline">
          {t("billing.contactUs")}
        </Link>
      </p>
    );
  }

  if (submitted) {
    // The list is checked every minute, so this follows the payment while the page stays open
    const payment = payments?.find((entry) => entry.transactionId === submitted.transactionId);
    const status = payment?.status ?? "pending";
    const declined = status === "failed" || status === "cancelled";
    const details = { amount: money(submitted.amount), trx: submitted.transactionId };
    return (
      <div
        className={cn(
          "space-y-4 rounded-lg border p-4",
          declined ? "border-amber-400! bg-amber-50/60 dark:bg-amber-950/20" : "border-green-300! bg-green-50/60 dark:border-green-900! dark:bg-green-950/20"
        )}
        role="status"
      >
        <p className="flex items-center gap-2 font-semibold">
          {declined ? (
            <XCircle className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden />
          ) : (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
          )}
          {declined ? t("billing.paymentStatus.failed") : status === "completed" ? t("billing.approvedTitle") : t("billing.submittedTitle")}
        </p>
        <PaymentSteps status={status} pass={Boolean(item.planSlug)} />
        <p className="text-sm">
          {declined
            ? payment?.declineReason
              ? t("billing.declinedBecause", { reason: payment.declineReason })
              : t("billing.declinedHelp")
            : t(status === "completed" ? "billing.approvedText" : "billing.submittedText", details)}
        </p>
        {status === "pending" && (
          <p className="text-sm text-muted">
            {checkout?.reviewMinutes ? `${t("billing.reviewTime", { time: duration(checkout.reviewMinutes) })} ` : ""}
            {t("billing.whereToLook")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            {item.productSlug ? <Link to="/dashboard/orders">{t("shop.myOrders")}</Link> : <Link to="/dashboard">{t("billing.keepWorking")}</Link>}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSubmitted(null)}>
            {declined ? t("billing.tryAgain") : t("billing.submitAnother")}
          </Button>
        </div>
      </div>
    );
  }

  const amountText = money(price.amount);
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("billing.method")}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const active = provider === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setDraft((previous) => ({ ...previous, provider: option }));
                  setProblem(null);
                }}
                className={cn(
                  "flex min-h-12 min-w-24 flex-1 items-center justify-center gap-2 rounded-lg border px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  active ? "border-primary bg-primary/10 ring-1 ring-primary" : "border-border hover:border-primary/50"
                )}
              >
                {option === "sslcommerz" ? (
                  <CreditCard className="h-4 w-4 shrink-0" aria-hidden />
                ) : (
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: WALLETS[option].color }}
                    aria-hidden
                  >
                    {WALLETS[option].name[0]}
                  </span>
                )}
                {option === "sslcommerz" ? t("billing.card") : t(`billing.wallet.${option}`)}
              </button>
            );
          })}
        </div>
      </fieldset>

      {price.rejected && <p className="text-sm text-amber-700 dark:text-amber-400">{t("billing.couponRejected")}</p>}
      {price.failed && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-amber-700 dark:text-amber-400">
          <p>{t("billing.couponFailed")}</p>
          <Button variant="outline" size="sm" onClick={price.retry}>
            {t("billing.retry")}
          </Button>
        </div>
      )}
      {price.discounted && !price.checking && (
        <p className="text-sm text-green-700 dark:text-green-400">
          {t("billing.couponApplied", { was: money(item.amount), now: amountText })}
        </p>
      )}

      {wallet ? (
        <form
          className="space-y-5 rounded-lg border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const wrong = paymentDetailProblem(wallet.method, senderNumber, transactionId, wallet.number);
            setProblem(wrong ? t(`billing.problem.${wrong}`, { wallet: t(`billing.wallet.${wallet.method}`) }) : null);
            if (!wrong) submitMutation.mutate();
          }}
        >
          <div className="space-y-3">
            <h3 className="font-semibold">{t("billing.step1", { wallet: t(`billing.wallet.${wallet.method}`) })}</h3>
            <p className="text-sm text-muted">
              {t("billing.step1Text", {
                wallet: t(`billing.wallet.${wallet.method}`),
                ussd: WALLETS[wallet.method].ussd,
                action: t(`billing.action.${wallet.method}.${wallet.accountType}`),
              })}
            </p>
            <dl className="divide-y divide-border rounded-lg bg-secondary/50 px-3">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-sm text-muted">{t(`billing.numberLabel.${wallet.accountType}`)}</dt>
                <dd className="flex items-center gap-3">
                  <span className="text-lg font-bold tabular-nums">{wallet.number}</span>
                  <CopyButton value={wallet.number} label={t("billing.copyNumber")} className="min-h-8 px-1">
                    {t("billing.copy")}
                  </CopyButton>
                </dd>
              </div>
              {wallet.accountName && (
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-sm text-muted">{t("billing.accountName")}</dt>
                  <dd className="text-right font-semibold">{wallet.accountName}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-sm text-muted">{t("billing.amountLabel")}</dt>
                <dd className="flex items-center gap-3">
                  <span className={cn("text-lg font-bold tabular-nums", (price.checking || price.failed) && "opacity-40")}>{amountText}</span>
                  <CopyButton value={String(price.amount)} label={t("billing.copyAmount")} className="min-h-8 px-1">
                    {t("billing.copy")}
                  </CopyButton>
                </dd>
              </div>
            </dl>
            {wallet.accountName && <p className="text-xs text-muted">{t("billing.accountNameHint")}</p>}
            {wallet.instructions && <p className="whitespace-pre-line text-sm">{wallet.instructions}</p>}
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">{t("billing.step2")}</h3>
            <TextField
              label={t("billing.senderNumber", { wallet: t(`billing.wallet.${wallet.method}`) })}
              value={senderNumber}
              onChange={(v) => {
                setDraft((previous) => ({ ...previous, senderNumber: toAsciiDigits(v) }));
                setProblem(null);
              }}
              placeholder="01XXXXXXXXX"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              required
            />
            <TextField
              label={t("billing.trxId")}
              hint={t("billing.trxHint")}
              value={transactionId}
              onChange={(v) => {
                setDraft((previous) => ({ ...previous, transactionId: toAsciiDigits(v).toUpperCase() }));
                setProblem(null);
              }}
              placeholder={t(`billing.trxPlaceholder.${wallet.method}`)}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              required
            />
          </div>

          {problem && (
            <p role="alert" className="rounded-lg border border-red-300! bg-red-50 p-3 text-sm text-red-800 dark:border-red-900! dark:bg-red-950/30 dark:text-red-200">
              {problem}
            </p>
          )}
          <Button
            type="submit"
            variant="gradient"
            className="h-auto min-h-11 w-full whitespace-normal py-2.5"
            disabled={disabled || submitMutation.isPending || price.checking || price.failed || !senderNumber.trim() || !transactionId.trim()}
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden />
            {submitMutation.isPending ? t("billing.submitting") : t("billing.submitItem", { amount: amountText, item: item.title })}
          </Button>
          <p className="text-xs text-muted">
            {t("billing.reviewNote")}
            {checkout?.reviewMinutes ? ` ${t("billing.reviewTime", { time: duration(checkout.reviewMinutes) })}` : ""}
          </p>
          <BuyerPromise pass={Boolean(item.planSlug)} className="border-t border-border pt-4" />
        </form>
      ) : (
        <Button variant="gradient" className="h-11 w-full" onClick={() => cardMutation.mutate()} disabled={disabled || cardMutation.isPending || price.checking || price.failed}>
          <CreditCard className="h-4 w-4" aria-hidden />
          {t("billing.payAmount", { amount: amountText })}
        </Button>
      )}
    </div>
  );
}
