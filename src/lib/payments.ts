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

/** GET /payments/methods */
export interface CheckoutMethods {
  methods: Array<{ method: ManualMethod; name: string; number: string; accountType: AccountType; instructions: string }>;
  /** Card checkout, only once SSLCommerz is set up in Admin -> Settings */
  card: boolean;
}

/** One of the signed-in user's payments, from GET /payments/history. */
export interface MyPayment {
  _id: string;
  item: string;
  /** Set for a Premium pass, null for a product */
  billingCycle: "weekly" | "monthly" | "yearly" | null;
  amount: number;
  provider: PaymentProvider;
  status: PaymentStatus;
  transactionId: string;
  createdAt: string;
  declineReason?: string;
}

/** One wallet's settings, from GET /admin/payment-methods. */
export interface MethodSettings {
  method: ManualMethod;
  name: string;
  number: string;
  accountType: AccountType;
  instructions: string;
  enabled: boolean;
  updatedAt: string | null;
}

export const PAYMENT_METHODS_KEY = ["admin-payment-methods"] as const;
export const MY_PAYMENTS_KEY = ["my-payments"] as const;
