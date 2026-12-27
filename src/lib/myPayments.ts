import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { TFunction } from "i18next";
import api from "@/lib/api";
import { AI_QUOTA_KEY } from "@/lib/ai";
import { MY_PAYMENTS_KEY, type MyPayment } from "@/lib/payments";
import { productText } from "@/lib/productText";
import { ME_KEY, TRIAL_KEY } from "@/lib/trial";
import { useAuthStore } from "@/store/authStore";
import type { Product } from "@/types";

/**
 * Payment results this browser has shown. A payment keeps its id when it is sent again after a decline,
 * so an entry also has the time of the decision: a second decline is news too.
 */
const SEEN_KEY = "payment-results-seen";

export const readSeen = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : [];
  } catch {
    return [];
  }
};

export const writeSeen = (entries: string[]) => {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(entries.slice(-100)));
  } catch {
    /* storage blocked: the notice shows again next time */
  }
};

export const seenEntry = (payment: Pick<MyPayment, "_id" | "status" | "reviewedAt">) => `${payment._id}:${payment.status}:${payment.reviewedAt ?? ""}`;

/** Results this page load has already refreshed the account and orders for. */
const refreshed = new Set<string>();

/**
 * The signed-in user's payments. Email can't be relied on, so the site itself has to say what became
 * of a payment: while one is being checked this looks again every minute, and a decision refreshes
 * the plan, credits and orders shown everywhere.
 */
export function useMyPayments() {
  const authed = useAuthStore((state) => state.isAuthenticated);
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: MY_PAYMENTS_KEY,
    queryFn: async () => (await api.get("/payments/history")).data.data as MyPayment[],
    enabled: authed,
    staleTime: 30_000,
    refetchInterval: ({ state }) => (state.data?.some((payment) => payment.status === "pending") ? 60_000 : false),
  });

  const { data } = query;
  useEffect(() => {
    const fresh = data?.filter((payment) => payment.status !== "pending" && !refreshed.has(seenEntry(payment))) ?? [];
    if (!fresh.length) return;
    fresh.forEach((payment) => refreshed.add(seenEntry(payment)));
    for (const queryKey of [ME_KEY, AI_QUOTA_KEY, TRIAL_KEY, ["my-orders"]]) queryClient.invalidateQueries({ queryKey });
  }, [data, queryClient]);

  return query;
}

/** What a payment was for, in the page's language. */
export const paymentTitle = (payment: MyPayment, t: TFunction, lang: string, products?: Product[]) => {
  if (payment.billingCycle) return t("billing.premiumPass", { length: t(`billing.pass.${payment.billingCycle}`) });
  // The payment has the English name; a product still on sale has the Bangla one too
  const product = products?.find((candidate) => candidate.slug === payment.productSlug);
  return product ? productText(product, lang).name : payment.item;
};
