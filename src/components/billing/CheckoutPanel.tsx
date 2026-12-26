import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CheckCircle2, CreditCard, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import { TextField } from "@/components/editor/fields";
import { useToast } from "@/components/ui/toast";
import api, { getErrorMessage } from "@/lib/api";
import { rememberCheckout, trackEvent, trackPurchase } from "@/lib/analytics";
import { MY_PAYMENTS_KEY, WALLETS, type CheckoutMethods, type PaymentProvider } from "@/lib/payments";
import { toAsciiDigits } from "@/lib/phone";
import { cn, formatCurrency } from "@/lib/utils";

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
}

interface Submitted {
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

  const { data, isFetching, isError } = useQuery({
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
    rejected: active && coupon === couponCode && !isFetching && (isError || data?.discount === 0),
  };
}

/**
 * Pays by bKash, Nagad or Rocket: send the money to the number shown, then submit the transaction
 * ID for an admin to check (Admin -> Payments). Cards appear only when SSLCommerz is set up.
 */
export function CheckoutPanel({ item, disabled, onSubmitted }: { item: CheckoutItem; disabled?: boolean; onSubmitted?: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [chosen, setChosen] = useState<PaymentProvider | null>(null);
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [submitted, setSubmitted] = useState<Submitted | null>(null);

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
      return (await api.post("/payments/manual", { ...purchase, method: provider, senderNumber, transactionId })).data.data as Submitted;
    },
    onSuccess: (data) => {
      trackEvent("purchase_request", { currency: "BDT", value: data.amount, item_name: label, payment_type: provider });
      // Counted when the payment is submitted (an admin then checks the transaction ID)
      trackPurchase({ value: data.amount, transactionId: data.transactionId });
      toast.add(t("billing.submitted"), "success");
      setSubmitted(data);
      setSenderNumber("");
      setTransactionId("");
      queryClient.invalidateQueries({ queryKey: MY_PAYMENTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      onSubmitted?.();
    },
    onError: (error: unknown) => toast.add(getErrorMessage(error, t("billing.submitFailed")), "error"),
  });

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (isError) {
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
        <Link to="/contact" className="text-primary hover:underline">
          {t("billing.contactUs")}
        </Link>
      </p>
    );
  }

  if (submitted) {
    return (
      <div className="space-y-3 rounded-lg border border-green-300 bg-green-50/60 p-4 dark:border-green-900 dark:bg-green-950/20" role="status">
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
          {t("billing.submittedTitle")}
        </p>
        <p className="text-sm">{t("billing.submittedText", { amount: formatCurrency(submitted.amount), trx: submitted.transactionId })}</p>
        <Button variant="outline" size="sm" onClick={() => setSubmitted(null)}>
          {t("billing.submitAnother")}
        </Button>
      </div>
    );
  }

  const amountText = formatCurrency(price.amount);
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
                onClick={() => setChosen(option)}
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
      {price.discounted && !price.checking && (
        <p className="text-sm text-green-700 dark:text-green-400">
          {t("billing.couponApplied", { was: formatCurrency(item.amount), now: amountText })}
        </p>
      )}

      {wallet ? (
        <form
          className="space-y-5 rounded-lg border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            submitMutation.mutate();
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
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-sm text-muted">{t("billing.amountLabel")}</dt>
                <dd className="flex items-center gap-3">
                  <span className={cn("text-lg font-bold tabular-nums", price.checking && "opacity-40")}>{amountText}</span>
                  <CopyButton value={String(price.amount)} label={t("billing.copyAmount")} className="min-h-8 px-1">
                    {t("billing.copy")}
                  </CopyButton>
                </dd>
              </div>
            </dl>
            {wallet.instructions && <p className="whitespace-pre-line text-sm">{wallet.instructions}</p>}
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">{t("billing.step2")}</h3>
            <TextField
              label={t("billing.senderNumber", { wallet: t(`billing.wallet.${wallet.method}`) })}
              value={senderNumber}
              onChange={(v) => setSenderNumber(toAsciiDigits(v))}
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
              onChange={(v) => setTransactionId(toAsciiDigits(v).toUpperCase())}
              placeholder={t(`billing.trxPlaceholder.${wallet.method}`)}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              required
            />
          </div>

          <Button
            type="submit"
            variant="gradient"
            className="h-11 w-full"
            disabled={disabled || submitMutation.isPending || price.checking || !senderNumber.trim() || !transactionId.trim()}
          >
            <Send className="h-4 w-4" aria-hidden />
            {submitMutation.isPending ? t("billing.submitting") : t("billing.submitReview")}
          </Button>
          <p className="text-xs text-muted">{t("billing.reviewNote")}</p>
        </form>
      ) : (
        <Button variant="gradient" className="h-11 w-full" onClick={() => cardMutation.mutate()} disabled={disabled || cardMutation.isPending || price.checking}>
          <CreditCard className="h-4 w-4" aria-hidden />
          {t("billing.payAmount", { amount: amountText })}
        </Button>
      )}
    </div>
  );
}
