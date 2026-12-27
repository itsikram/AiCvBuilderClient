import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CalendarX2, LifeBuoy, RotateCcw, ShieldCheck } from "lucide-react";
import { WhatsAppLink } from "@/components/support/WhatsAppLink";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";

/**
 * What a buyer wants to know at the moment of sending money, beside the payment form. Every line is a
 * rule the site really follows: legal.ts (refund-policy) for refunds, and passes that never renew.
 */
export function BuyerPromise({ pass, className }: { pass: boolean; className?: string }) {
  const { t } = useTranslation();
  const { lp } = useLang();
  const lines = [
    { icon: ShieldCheck, text: t("billing.promise.pin") },
    { icon: RotateCcw, text: t("billing.promise.refund"), link: { to: lp("/refund-policy"), label: t("billing.promise.refundLink") } },
    ...(pass ? [{ icon: CalendarX2, text: t("billing.promise.noRenewal") }] : []),
    { icon: LifeBuoy, text: t("billing.promise.help"), link: { to: lp("/contact"), label: t("billing.contactUs") }, whatsapp: true },
  ];
  return (
    <ul className={cn("space-y-2 text-sm", className)}>
      {lines.map(({ icon: Icon, text, link, whatsapp }) => (
        <li key={text} className="flex items-start gap-2">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
          <span>
            {text}{" "}
            {link && (
              // A new tab, so the half-filled payment form stays open
              <Link to={link.to} target="_blank" className="text-primary underline underline-offset-2">
                {link.label}
              </Link>
            )}
            {whatsapp && <WhatsAppLink message={t("billing.promise.whatsappMessage")} className="ml-3 inline-flex items-center gap-1 text-primary underline underline-offset-2" />}
          </span>
        </li>
      ))}
    </ul>
  );
}
