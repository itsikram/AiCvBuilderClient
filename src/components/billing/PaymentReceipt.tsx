import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { MyPayment } from "@/lib/payments";
import { PRINT_ROOT_ID, printResume } from "@/lib/resume/print";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { taka } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

/** A receipt number people can read out: the end of the payment's own id. */
const receiptNumber = (payment: MyPayment) => payment._id.slice(-8).toUpperCase();

function ReceiptBody({ payment, title }: { payment: MyPayment; title: string }) {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const date = (iso: string) => new Date(iso).toLocaleDateString(i18n.language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "long" });
  const price = (amount: number) => taka(amount, i18n.language);
  const discount = payment.discountAmount ?? 0;
  const rows: Array<[string, string | undefined]> = [
    [t("receipt.number"), receiptNumber(payment)],
    [t("receipt.paidBy"), user ? `${user.name}, ${user.email}` : undefined],
    [t("receipt.item"), title],
    [t("receipt.period"), payment.premiumFrom && payment.premiumUntil ? `${date(payment.premiumFrom)} – ${date(payment.premiumUntil)}` : undefined],
    [t("receipt.price"), discount > 0 ? price(payment.amount + discount) : undefined],
    [t("receipt.discount"), discount > 0 ? `${price(discount)}${payment.couponCode ? ` (${payment.couponCode})` : ""}` : undefined],
    [t("receipt.method"), payment.provider === "sslcommerz" ? t("billing.card") : t(`billing.wallet.${payment.provider}`)],
    [t("receipt.from"), payment.senderNumber],
    [t("billing.trxId"), payment.transactionId],
    [t("receipt.submitted"), date(payment.createdAt)],
    [t("receipt.approved"), payment.reviewedAt ? date(payment.reviewedAt) : undefined],
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-lg font-bold">{SITE_NAME}</p>
        <p className="text-sm">{SITE_URL.replace(/^https?:\/\//, "")}</p>
      </div>
      <dl className="divide-y divide-slate-200 border-y border-slate-200! text-sm">
        {rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="shrink-0 opacity-75">{label}</dt>
              <dd className="break-words text-right font-medium [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        <div className="flex justify-between gap-4 py-3 text-base">
          <dt className="font-semibold">{t("receipt.total")}</dt>
          <dd className="font-bold">{price(payment.amount)}</dd>
        </div>
      </dl>
      <p className="text-xs opacity-75">{t("receipt.note")}</p>
    </div>
  );
}

/**
 * A printable record of an approved payment. "Payment receipt", never an invoice: the site issues no
 * VAT or tax documents. The print copy uses the same #cv-print-root as CVs (index.css hides the rest).
 */
export function PaymentReceipt({ payment, title, onClose }: { payment: MyPayment; title: string; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("receipt.title")}
        size="sm"
        footer={
          <Button onClick={() => void printResume(`${t("receipt.title")} ${receiptNumber(payment)}`)}>
            <Printer className="h-4 w-4" aria-hidden />
            {t("receipt.print")}
          </Button>
        }
      >
        <ReceiptBody payment={payment} title={title} />
      </Dialog>
      {createPortal(
        <div id={PRINT_ROOT_ID} aria-hidden className="bg-white text-black">
          <div style={{ width: "160mm", margin: "20mm auto" }}>
            <h1 className="mb-6 text-2xl font-bold">{t("receipt.title")}</h1>
            <ReceiptBody payment={payment} title={title} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
