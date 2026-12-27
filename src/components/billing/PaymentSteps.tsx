import { useTranslation } from "react-i18next";
import { Check, X } from "lucide-react";
import type { PaymentStatus } from "@/lib/payments";
import { cn } from "@/lib/utils";

/** Sent, being checked, done: where a payment is, so nobody has to guess after sending money. */
export function PaymentSteps({ status, pass, className }: { status: PaymentStatus; pass: boolean; className?: string }) {
  const { t } = useTranslation();
  const declined = status === "failed" || status === "cancelled";
  const steps = [
    { key: "sent", label: t("billing.steps.sent"), state: "done" },
    { key: "check", label: declined ? t("billing.steps.notConfirmed") : t("billing.steps.check"), state: status === "pending" ? "current" : declined ? "failed" : "done" },
    { key: "ready", label: pass ? t("billing.steps.passReady") : t("billing.steps.itemReady"), state: status === "completed" ? "done" : "waiting" },
  ] as const;
  return (
    <ol className={cn("grid grid-cols-3 gap-2 text-center text-xs", className)}>
      {steps.map((step, index) => (
        <li key={step.key} aria-current={step.state === "current" ? "step" : undefined} className="relative flex flex-col items-center gap-1.5">
          {index > 0 && (
            <span
              className={cn("absolute right-1/2 top-3 mr-4 h-0.5 w-[calc(100%-1.5rem)]", steps[index - 1].state === "done" ? "bg-green-600" : "bg-border")}
              aria-hidden
            />
          )}
          <span
            className={cn(
              "relative flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
              step.state === "done" && "bg-green-700 text-white",
              step.state === "current" && "bg-primary text-primary-foreground ring-4 ring-primary/20",
              step.state === "failed" && "bg-red-700 text-white",
              step.state === "waiting" && "bg-secondary text-muted"
            )}
            aria-hidden
          >
            {step.state === "done" ? <Check className="h-3.5 w-3.5" /> : step.state === "failed" ? <X className="h-3.5 w-3.5" /> : t(`billing.steps.n${index + 1}`)}
          </span>
          <span className={cn(step.state === "waiting" ? "text-muted" : "font-medium")}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
