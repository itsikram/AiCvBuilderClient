import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AlertTriangle, CheckCircle2, Clock, X } from "lucide-react";
import api from "@/lib/api";
import { paymentTitle, readSeen, seenEntry, useMyPayments, writeSeen } from "@/lib/myPayments";
import type { MyPayment } from "@/lib/payments";
import { cn, taka } from "@/lib/utils";
import type { Product } from "@/types";

/** Results older than this are history, not news (a new device has seen nothing yet). */
const NEWS_MS = 14 * 24 * 60 * 60 * 1000;

const time = (iso: string) => new Date(iso).getTime();

const isNews = (payment: MyPayment) =>
  Date.now() - time(payment.reviewedAt ?? payment.createdAt) < NEWS_MS && !(payment.premiumUntil && time(payment.premiumUntil) < Date.now());

/** Whether they have since paid for the same kind of thing, for example with the transaction ID corrected. */
const isReplaced = (declined: MyPayment, payments: MyPayment[]) =>
  payments.some(
    (newer) =>
      newer._id !== declined._id &&
      Boolean(newer.billingCycle) === Boolean(declined.billingCycle) &&
      newer.productSlug === declined.productSlug &&
      time(newer.createdAt) > time(declined.reviewedAt ?? declined.createdAt)
  );

/**
 * Says what became of a payment on every dashboard page. Someone who just sent money must not have to
 * find the Billing page to learn whether it arrived.
 */
export function PaymentStatusBanner() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const { data: payments } = useMyPayments();
  const [seen, setSeen] = useState(readSeen);

  const payment =
    payments?.find((entry) => entry.status === "failed" && isNews(entry) && !isReplaced(entry, payments) && !seen.includes(seenEntry(entry))) ??
    payments?.find((entry) => entry.status === "completed" && isNews(entry) && !seen.includes(seenEntry(entry))) ??
    payments?.find((entry) => entry.status === "pending" && entry.provider !== "sslcommerz");

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get("/payments/products")).data.data as Product[],
    enabled: Boolean(payment && !payment.billingCycle),
    staleTime: 5 * 60_000,
  });

  if (!payment) return null;
  // Billing already opens with the waiting payment
  if (payment.status === "pending" && pathname === "/dashboard/billing") return null;

  const pending = payment.status === "pending";
  const failed = payment.status === "failed";
  const Icon = pending ? Clock : failed ? AlertTriangle : CheckCircle2;
  const values = {
    amount: taka(payment.amount, i18n.language),
    item: paymentTitle(payment, t, i18n.language, products),
    trx: payment.transactionId,
    date: payment.premiumUntil ? new Date(payment.premiumUntil).toLocaleDateString(i18n.language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium" }) : "",
  };
  const dismiss = () => {
    const next = [...seen, seenEntry(payment)];
    setSeen(next);
    writeSeen(next);
  };

  return (
    <div
      role="status"
      className={cn(
        "mb-4 flex items-start gap-3 rounded-lg border p-3 text-sm",
        pending && "border-border bg-card",
        failed && "border-amber-400! bg-amber-50 text-amber-950 dark:border-amber-800! dark:bg-amber-950/30 dark:text-amber-100",
        !pending && !failed && "border-green-300! bg-green-50 text-green-950 dark:border-green-900! dark:bg-green-950/30 dark:text-green-100"
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="[overflow-wrap:anywhere]">
          {pending
            ? t("billing.banner.pending", values)
            : failed
              ? t(payment.declineReason ? "billing.banner.failedReason" : "billing.banner.failed", { ...values, reason: payment.declineReason })
              : t(payment.premiumUntil ? "billing.banner.approvedUntil" : "billing.banner.approved", values)}
        </p>
        <Link to="/dashboard/billing#payments" className="mt-1 inline-block font-medium underline underline-offset-2">
          {failed ? t("billing.banner.fix") : t("billing.banner.open")}
        </Link>
      </div>
      {!pending && (
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("common.close")}
          className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
}
