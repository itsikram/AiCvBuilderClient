import type { TFunction } from "i18next";
import type { ManualMethod } from "@/lib/payments";
import { localNumber } from "@/lib/trial";
import type { Product, SubscriptionPlan } from "@/types";

/**
 * What is on sale, in the reader's language. The API stores names and descriptions in English only,
 * so Bangla pages asked people to pay for something they couldn't read. Every number comes from the
 * record itself, so a change in Admin never leaves an old one here.
 */

interface SaleText {
  name: string;
  description: string;
}

type SaleItem = Pick<Product, "slug" | "name" | "description"> & Partial<Pick<Product, "quantity" | "validDays">>;

const screeningBn = (quantity: string): SaleText => ({
  name: `সিভি স্ক্রিনিং: ${quantity}টি সিভি`,
  description: `নিয়োগকর্তাদের জন্য: চাকরির বিবরণের সাথে মিলিয়ে ${quantity}জন প্রার্থীর সিভিতে এআই দিয়ে নম্বর দিন।`,
});

/** By slug, from the pack's size and how many days it lasts ("" when it doesn't expire) */
const PRODUCTS_BN: Record<string, (quantity: string, validDays: string) => SaleText> = {
  "pdf-credit": (quantity) => ({
    name: `ওয়াটারমার্ক ছাড়া ${quantity}টি পিডিএফ`,
    description: "প্রিমিয়াম না কিনেই শেষের ছোট লাইনটি ছাড়া সিভি ডাউনলোড করুন।",
  }),
  "ai-pack-viva": (quantity, validDays) => ({
    name: "ভাইভা ও ইন্টারভিউ অনুশীলন প্যাক",
    description: `${validDays && `${validDays} দিনের জন্য `}বাড়তি ${quantity}টি এআই রিকোয়েস্ট: এআই ইন্টারভিউ কোচের সাথে বিসিএস, ব্যাংক ও চাকরির ভাইভার প্রশ্ন অনুশীলন করুন, সিভিও আরও ভালো করুন।`,
  }),
  "screening-25": screeningBn,
  "screening-100": screeningBn,
};

/** A product's name and description. Products without a Bangla text yet keep the API's English one. */
export const productText = (product: SaleItem, lang: string): SaleText => {
  const translated = lang === "bn" && product.quantity ? PRODUCTS_BN[product.slug] : undefined;
  return translated
    ? translated(localNumber(product.quantity ?? 0, lang), product.validDays ? localNumber(product.validDays, lang) : "")
    : { name: product.name, description: product.description };
};

/** A plan's name, one line about it, and bullets built from the limits the server enforces. */
export const planText = (plan: SubscriptionPlan, lang: string): SaleText & { bullets: string[] } => {
  const { limits } = plan;
  const bn = lang === "bn";
  const n = (value: number) => localNumber(value, lang);
  const known: Record<string, SaleText> = bn
    ? {
        free: { name: "ফ্রি", description: "পুরো একটি সিভি বানিয়ে ডাউনলোড করার জন্য।" },
        premium: { name: "প্রিমিয়াম", description: "যারা একাধিক চাকরিতে আবেদন করছেন, তাদের জন্য।" },
      }
    : {
        free: { name: "Free", description: "For making a complete CV and downloading it." },
        premium: { name: "Premium", description: "For applying to several jobs." },
      };

  const cvs =
    limits.maxResumes < 0
      ? bn ? "যত খুশি সিভি" : "Unlimited CVs"
      : bn ? `${n(limits.maxResumes)}টি সিভি` : `${n(limits.maxResumes)} CV${limits.maxResumes === 1 ? "" : "s"}`;
  const ai =
    limits.maxAiRequests < 0
      ? bn ? "যত খুশি এআই রিকোয়েস্ট" : "Unlimited AI requests"
      : bn ? `মাসে ${n(limits.maxAiRequests)}টি এআই রিকোয়েস্ট` : `${n(limits.maxAiRequests)} AI requests a month`;

  return {
    ...(known[plan.slug] ?? { name: plan.name, description: plan.description }),
    bullets: [
      cvs,
      limits.premiumTemplates
        ? bn ? "প্রিমিয়ামসহ সব টেমপ্লেট" : "Every template, Premium ones too"
        : bn ? "সব ফ্রি টেমপ্লেট" : "All free templates",
      limits.watermarkPdf
        ? bn ? "পিডিএফ ডাউনলোড, শেষে ছোট একটি লাইনসহ" : "PDF download, with one small line at the end"
        : bn ? "পিডিএফ ডাউনলোড, বাড়তি কোনো লাইন ছাড়া" : "PDF download, with no added line",
      ai,
      ...(limits.atsChecker ? [bn ? "এআই ATS চেকার" : "AI ATS checker"] : []),
      ...(limits.coverLetters ? [bn ? "এআই কভার লেটার" : "AI cover letters"] : []),
    ],
  };
};

export type PassCycle = "weekly" | "monthly" | "yearly";

export interface Pass {
  cycle: PassCycle;
  days: number;
  price: number;
}

/** Days of Premium each pass gives, as the server grants them (PASS_DAYS in subscription.service.ts). */
const PASS_DAYS: Record<PassCycle, number> = { weekly: 7, monthly: 30, yearly: 365 };

/** The passes on sale, shortest first. One without a price (Admin -> Plans) isn't offered. */
export const planPasses = (plan?: Pick<SubscriptionPlan, "priceWeekly" | "priceMonthly" | "priceYearly">): Pass[] =>
  plan
    ? [
        { cycle: "weekly" as const, days: PASS_DAYS.weekly, price: plan.priceWeekly ?? 0 },
        { cycle: "monthly" as const, days: PASS_DAYS.monthly, price: plan.priceMonthly },
        { cycle: "yearly" as const, days: PASS_DAYS.yearly, price: plan.priceYearly },
      ].filter((pass) => pass.price > 0)
    : [];

/**
 * How much less the 1-year pass costs than twelve 30-day passes, in whole percent. Rounded down so it
 * is never overstated, and 0 when there is nothing to save: show no claim then.
 */
export const yearlySaving = (plan?: Pick<SubscriptionPlan, "priceMonthly" | "priceYearly">): number =>
  plan && plan.priceMonthly > 0 && plan.priceYearly > 0
    ? Math.max(0, Math.floor((1 - plan.priceYearly / (12 * plan.priceMonthly)) * 100))
    : 0;

/**
 * "bKash, Nagad or Rocket", naming only the wallets checkout offers now. Prerendered pages and the
 * moment before the settings load don't know them yet, so they name no list.
 */
export const walletList = (t: TFunction, wallets?: ManualMethod[]): string => {
  if (!wallets?.length) return t("footer.paymentsAny");
  const names = wallets.map((wallet) => t(`billing.wallet.${wallet}`));
  const last = names[names.length - 1];
  return names.length === 1 ? last : t("payHelp.walletList", { first: names.slice(0, -1).join(", "), last });
};
