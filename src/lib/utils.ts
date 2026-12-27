import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "BDT"): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
}

/** A price as people in Bangladesh write it, in the page's own digits: ৳1,500 or ৳১,৫০০. */
export const taka = (amount: number, lang: string): string => `৳${amount.toLocaleString(lang === "bn" ? "bn-BD" : "en")}`;

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}
