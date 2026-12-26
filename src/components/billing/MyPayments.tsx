import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";
import { MY_PAYMENTS_KEY, type MyPayment, type PaymentStatus } from "@/lib/payments";
import { ME_KEY } from "@/lib/trial";
import { formatCurrency } from "@/lib/utils";

const TONE: Record<PaymentStatus, "success" | "outline" | "secondary"> = {
  completed: "success",
  pending: "outline",
  failed: "secondary",
  cancelled: "secondary",
  refunded: "secondary",
};

/** The user's payments and whether each has been checked yet. Hidden until there is one. */
export function MyPayments() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data: payments } = useQuery({
    queryKey: MY_PAYMENTS_KEY,
    queryFn: async () => (await api.get("/payments/history")).data.data as MyPayment[],
    // While one is being checked, look for the result
    refetchInterval: (query) => (query.state.data?.some((payment) => payment.status === "pending") ? 60_000 : false),
  });

  // An approval while this page is open: refresh the plan and credits shown around the site
  const approved = payments?.filter((payment) => payment.status === "completed").length;
  const lastApproved = useRef(approved);
  useEffect(() => {
    if (lastApproved.current !== undefined && approved !== undefined && approved > lastApproved.current) {
      queryClient.invalidateQueries({ queryKey: ME_KEY });
    }
    lastApproved.current = approved;
  }, [approved, queryClient]);

  if (!payments?.length) return null;
  const date = (iso: string) => new Date(iso).toLocaleDateString(i18n.language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium" });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("billing.myPayments")}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {payments.map((payment) => (
            <li key={payment._id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="font-medium">
                  {payment.billingCycle ? t("billing.premiumPass", { length: t(`billing.pass.${payment.billingCycle}`) }) : payment.item} ·{" "}
                  {formatCurrency(payment.amount)}
                </p>
                <p className="text-sm text-muted">
                  {payment.provider === "sslcommerz" ? t("billing.card") : t(`billing.wallet.${payment.provider}`)} ·{" "}
                  <span className="break-all">{payment.transactionId}</span> · {date(payment.createdAt)}
                </p>
                {payment.status === "failed" && (
                  <p className="mt-1 text-sm">{payment.declineReason ? t("billing.declinedBecause", { reason: payment.declineReason }) : t("billing.declinedHelp")}</p>
                )}
              </div>
              <Badge variant={TONE[payment.status]}>{t(`billing.paymentStatus.${payment.status}`)}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
