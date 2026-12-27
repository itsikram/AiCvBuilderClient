import { useId } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react";
import { walletList } from "@/lib/productText";
import { usePublicConfig } from "@/lib/publicConfig";
import { localNumber } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";

/**
 * Paying means sending money to a phone number and waiting for a person to check it, which looks like
 * a common scam until it is explained. This says what happens at each step and answers what people
 * worry about first. Refund wording follows the refund policy (content/legal.ts): change both together.
 */
export function HowPayingWorks({ id, className }: { id?: string; className?: string }) {
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const { wallets } = usePublicConfig();
  const headingId = useId();
  const steps = t("payHelp.steps", {
    returnObjects: true,
    wallets: walletList(t, wallets),
    // The same words the Billing page uses for each status
    checking: t("billing.paymentStatus.pending"),
    approved: t("billing.paymentStatus.completed"),
    declined: t("billing.paymentStatus.failed"),
  }) as Array<{ title: string; text: string }>;
  const answers = t("payHelp.answers", { returnObjects: true, declined: t("billing.paymentStatus.failed") }) as Array<{ q: string; a: string }>;
  const link = "text-primary underline underline-offset-2 dark:text-blue-400";

  return (
    <section id={id} className={cn("scroll-mt-24", className)} aria-labelledby={headingId}>
      <h2 id={headingId} className="text-center text-3xl font-bold">{t("payHelp.title")}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{t("payHelp.intro")}</p>

      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-2xl border border-border bg-background p-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">
              {localNumber(index + 1, lang)}
            </span>
            <h3 className="mt-3 font-semibold">{step.title}</h3>
            <p className="mt-1 text-sm text-muted">{step.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-green-300! bg-green-50/60 p-5 dark:border-green-900! dark:bg-green-950/20">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-700 dark:text-green-400" aria-hidden="true" />
        <div>
          <h3 className="font-semibold">{t("payHelp.pinTitle")}</h3>
          <p className="mt-1 text-sm">{t("payHelp.pinText")}</p>
        </div>
      </div>

      <dl className="mt-4 grid gap-x-8 gap-y-5 rounded-2xl border border-border bg-background p-5 md:grid-cols-2">
        {answers.map((answer) => (
          <div key={answer.q}>
            <dt className="font-semibold">{answer.q}</dt>
            <dd className="mt-1 text-sm text-muted">{answer.a}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-center text-sm text-muted">
        <Link to={lp("/refund-policy")} className={cn("inline-block py-2", link)}>{t("payHelp.refundLink")}</Link>
        {" · "}
        <Link to={lp("/contact")} className={cn("inline-block py-2", link)}>{t("payHelp.contactLink")}</Link>
      </p>
    </section>
  );
}
