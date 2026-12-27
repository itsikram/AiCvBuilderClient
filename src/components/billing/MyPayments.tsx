import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Receipt, RotateCcw } from "lucide-react";
import { PaymentReceipt } from "@/components/billing/PaymentReceipt";
import { PaymentSteps } from "@/components/billing/PaymentSteps";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import api, { getErrorCode, getErrorMessage } from "@/lib/api";
import { paymentTitle, useMyPayments } from "@/lib/myPayments";
import { MY_PAYMENTS_KEY, type MyPayment, type PaymentStatus } from "@/lib/payments";
import { useLang } from "@/lib/useLang";
import { taka } from "@/lib/utils";
import type { Product } from "@/types";

const TONE: Record<PaymentStatus, "success" | "outline" | "secondary"> = {
  completed: "success",
  pending: "outline",
  failed: "secondary",
  cancelled: "secondary",
  refunded: "secondary",
};

/** The user's payments: where each one is, why one wasn't confirmed, and receipts. Hidden until there is one. */
export function MyPayments() {
  const { t, i18n } = useTranslation();
  const { lp } = useLang();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: payments } = useMyPayments();
  const [receipt, setReceipt] = useState<MyPayment | null>(null);
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get("/payments/products")).data.data as Product[],
    enabled: Boolean(payments?.some((payment) => !payment.billingCycle)),
    staleTime: 5 * 60_000,
  });

  // The same transaction ID again, for someone whose details were right all along
  const recheck = useMutation({
    mutationFn: async (payment: MyPayment) =>
      api.post("/payments/manual", {
        method: payment.provider,
        senderNumber: payment.senderNumber,
        transactionId: payment.transactionId,
        shownAmount: payment.amount,
        ...(payment.billingCycle
          ? { planSlug: "premium", billingCycle: payment.billingCycle, couponCode: payment.couponCode }
          : { productSlug: payment.productSlug }),
      }),
    onSuccess: (_data, payment) => {
      // Show it as waiting at once: the list may not reload on a weak connection
      queryClient.setQueriesData<MyPayment[]>({ queryKey: MY_PAYMENTS_KEY }, (list) =>
        list?.map((entry) => (entry._id === payment._id ? { ...entry, status: "pending", declineReason: undefined } : entry))
      );
      toast.add(t("billing.recheckSent"), "success");
    },
    onError: (error) => {
      const code = getErrorCode(error);
      const message = getErrorMessage(error, t("billing.submitFailed"));
      toast.add(code ? t(`billing.problem.${code}`, { defaultValue: message }) : message, "error");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: MY_PAYMENTS_KEY });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });

  if (!payments?.length) return null;
  const date = (iso: string) => new Date(iso).toLocaleDateString(i18n.language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium" });
  const title = (payment: MyPayment) => paymentTitle(payment, t, i18n.language, products);

  return (
    <Card id="payments" className="scroll-mt-4">
      <CardHeader>
        <CardTitle>{t("billing.myPayments")}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {payments.map((payment) => {
            const pass = Boolean(payment.billingCycle);
            // A service order also needs its notes, so that one goes through the Extras page again
            const canRecheck =
              payment.status === "failed" &&
              payment.provider !== "sslcommerz" &&
              Boolean(payment.senderNumber) &&
              (pass || Boolean(products?.some((product) => product.slug === payment.productSlug && product.kind !== "service")));
            return (
              <li key={payment._id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {title(payment)} · {taka(payment.amount, i18n.language)}
                    </p>
                    <p className="text-sm text-muted">
                      {payment.provider === "sslcommerz" ? t("billing.card") : t(`billing.wallet.${payment.provider}`)} ·{" "}
                      <span className="break-all">{payment.transactionId}</span> · {date(payment.createdAt)}
                    </p>
                    {payment.status === "completed" && payment.premiumFrom && payment.premiumUntil && (
                      <p className="text-sm text-muted">{t("billing.covers", { from: date(payment.premiumFrom), until: date(payment.premiumUntil) })}</p>
                    )}
                  </div>
                  <Badge variant={TONE[payment.status]}>{t(`billing.paymentStatus.${payment.status}`)}</Badge>
                </div>

                {payment.status === "pending" && payment.provider !== "sslcommerz" && (
                  <>
                    <PaymentSteps status="pending" pass={pass} />
                    <p className="text-sm text-muted">{t("billing.waiting")}</p>
                  </>
                )}
                {payment.status === "failed" && (
                  <div className="space-y-2 rounded-lg bg-secondary/50 p-3 text-sm">
                    <p>{payment.declineReason ? t("billing.declinedBecause", { reason: payment.declineReason }) : t("billing.declinedShort")}</p>
                    <p className="text-muted">{t("billing.declinedNext")}</p>
                    <div className="flex flex-wrap gap-2">
                      {canRecheck && (
                        <Button variant="outline" size="sm" className="h-auto min-h-9 whitespace-normal" disabled={recheck.isPending} onClick={() => recheck.mutate(payment)}>
                          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden />
                          {t("billing.recheck")}
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" asChild>
                        <Link to={lp("/contact")}>{t("billing.contactUs")}</Link>
                      </Button>
                    </div>
                  </div>
                )}
                {payment.status === "completed" && (
                  <Button variant="outline" size="sm" onClick={() => setReceipt(payment)}>
                    <Receipt className="h-4 w-4" aria-hidden />
                    {t("receipt.open")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
      {receipt && <PaymentReceipt payment={receipt} title={title(receipt)} onClose={() => setReceipt(null)} />}
    </Card>
  );
}
