import { toAsciiDigits } from "@/lib/phone";

/** Wallets paid by hand: the customer sends the money, then submits their number and transaction ID. */
export type ManualMethod = "bkash" | "nagad" | "rocket";
export type PaymentProvider = ManualMethod | "sslcommerz";
export type AccountType = "personal" | "merchant" | "agent";
export type PaymentStatus = "pending" | "completed" | "failed" | "cancelled" | "refunded";

/** Each wallet's brand colour (dark enough for white text) and the USSD code that opens it without the app. */
export const WALLETS: Record<ManualMethod, { name: string; color: string; ussd: string }> = {
  bkash: { name: "bKash", color: "#d12053", ussd: "*247#" },
  nagad: { name: "Nagad", color: "#c2410c", ussd: "*167#" },
  rocket: { name: "Rocket", color: "#7b2d8b", ussd: "*322#" },
};

export const PROVIDER_NAMES: Record<PaymentProvider, string> = {
  bkash: WALLETS.bkash.name,
  nagad: WALLETS.nagad.name,
  rocket: WALLETS.rocket.name,
  sslcommerz: "Card / SSLCommerz",
};

/** What is wrong with the details of a sent payment, as a key under billing.problem; undefined when they look right. */
export const paymentDetailProblem = (method: ManualMethod, sender: string, transactionId: string, ourNumber: string) => {
  const number = toAsciiDigits(sender).replace(/[\s\-().+]/g, "").replace(/^(?:00)?88(?=01)/, "");
  const trx = toAsciiDigits(transactionId).replace(/\s+/g, "").toUpperCase();
  const mobile = /^01[3-9]\d{8}$/;
  // A Rocket account number may have its 12th check digit
  if (!mobile.test(number) && !(method === "rocket" && /^01[3-9]\d{9}$/.test(number))) return "sender";
  if (number.slice(0, 11) === ourNumber.slice(0, 11)) return "senderOurs";
  if (mobile.test(trx)) return "trxIsNumber";
  if (!/^[A-Z0-9]{6,20}$/.test(trx)) return "trx";
  return undefined;
};

/** GET /payments/methods */
export interface CheckoutMethods {
  methods: Array<{
    method: ManualMethod;
    name: string;
    number: string;
    accountType: AccountType;
    /** The name the wallet app shows for this number; empty until an admin enters it */
    accountName?: string;
    instructions: string;
  }>;
  /** Card checkout, only once SSLCommerz is set up in Admin -> Settings */
  card: boolean;
  /** How long payments usually wait to be checked, measured by the server; null until enough have been */
  reviewMinutes?: number | null;
}

/** One of the signed-in user's payments, from GET /payments/history. */
export interface MyPayment {
  _id: string;
  item: string;
  /** Set for a Premium pass, null for a product */
  billingCycle: "weekly" | "monthly" | "yearly" | null;
  productSlug?: string;
  amount: number;
  provider: PaymentProvider;
  status: PaymentStatus;
  transactionId: string;
  createdAt: string;
  declineReason?: string;
  /** For the receipt */
  currency?: string;
  senderNumber?: string;
  discountAmount?: number;
  couponCode?: string;
  /** When an admin approved or declined it */
  reviewedAt?: string;
  /** The Premium days an approved pass gave */
  premiumFrom?: string;
  premiumUntil?: string;
}

/** One wallet's settings, from GET /admin/payment-methods. */
export interface MethodSettings {
  method: ManualMethod;
  name: string;
  number: string;
  accountType: AccountType;
  accountName: string;
  instructions: string;
  enabled: boolean;
  updatedAt: string | null;
}

export const PAYMENT_METHODS_KEY = ["admin-payment-methods"] as const;
export const MY_PAYMENTS_KEY = ["my-payments"] as const;
