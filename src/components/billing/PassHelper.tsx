import { useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Pass, PassCycle } from "@/lib/productText";
import { localNumber } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import { cn, taka } from "@/lib/utils";
import type { Product, SubscriptionPlan } from "@/types";

interface ChoiceRowProps {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

/** One radio button drawn as a full-width row. A real radio, so arrow keys and screen readers work. */
export function ChoiceRow({ name, checked, onChange, children }: ChoiceRowProps) {
  return (
    <label
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors",
        checked ? "border-primary! bg-primary/10" : "hover:border-primary/50!"
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      />
      {children}
    </label>
  );
}

interface Answers {
  cvs?: "few" | "many";
  tools?: "no" | "yes";
  /** Asked when Free covers the rest: is the footer line on free PDFs all right? */
  line?: "fine" | "remove";
  /** Asked when only Premium will do */
  time?: PassCycle;
}

type Advice = "free" | "pdf" | PassCycle;

/**
 * The cheapest thing that covers the answers, or null while one is missing. When a product isn't on
 * sale, the shortest pass that covers the need takes its place.
 */
const advise = (answers: Answers, passes: Pass[], pdfOnSale: boolean): Advice | null => {
  const { cvs, tools, line, time } = answers;
  if (!cvs || !tools) return null;
  if (cvs === "few" && tools === "no") {
    if (!line) return null;
    if (line === "fine") return "free";
    return pdfOnSale ? "pdf" : passes[0].cycle;
  }
  if (!time) return null;
  const order: PassCycle[] = ["weekly", "monthly", "yearly"];
  const longEnough = passes.find((pass) => order.indexOf(pass.cycle) >= order.indexOf(time));
  return (longEnough ?? passes[passes.length - 1]).cycle;
};

interface PassHelperProps {
  free: SubscriptionPlan;
  /** Passes on sale, shortest first; at least one */
  passes: Pass[];
  /** Length of the free trial this visitor can still start, 0 when there is none */
  trialDays: number;
  /** The single PDF credit, when it is on sale */
  pdf?: Product;
  /** Where "start free" and "start the trial" lead */
  startPath: string;
  trialPath: string;
  /** Turns a checkout page into a link that also works for signed-out visitors */
  buyPath: (page: string) => string;
  /** Where on the page the footer line of free PDFs is shown */
  lineHref: string;
  className?: string;
}

/** "Which one do I need?": up to three questions and one answer, which is often not to pay. */
export function PassHelper({ free, passes, trialDays, pdf, startPath, trialPath, buyPath, lineHref, className }: PassHelperProps) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const id = useId();
  const [answers, setAnswers] = useState<Answers>({});

  const n = (value: number) => localNumber(value, lang);
  const priceOf = (cycle: PassCycle) => passes.find((pass) => pass.cycle === cycle)?.price ?? 0;
  const { maxResumes, maxAiRequests } = free.limits;
  // From this many months on, the 1-year pass costs less than buying 30-day passes
  const yearMonths = priceOf("yearly") && priceOf("monthly") ? Math.floor(priceOf("yearly") / priceOf("monthly")) + 1 : 0;

  const question = <K extends keyof Answers>(key: K, options: Array<{ value: NonNullable<Answers[K]>; label: string }>, legend: string, hint?: ReactNode) => (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      {hint}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <ChoiceRow
            key={option.value}
            name={`${id}-${key}`}
            checked={answers[key] === option.value}
            onChange={() => setAnswers((current) => ({ ...current, [key]: option.value }))}
          >
            {option.label}
          </ChoiceRow>
        ))}
      </div>
    </fieldset>
  );

  // A plan with unlimited free CVs has nothing to ask here
  const given: Answers = maxResumes < 0 ? { ...answers, cvs: "few" } : answers;
  const freeCovers = given.cvs === "few" && given.tools === "no";
  const advice = advise(given, passes, Boolean(pdf));

  const pass = passes.find((candidate) => candidate.cycle === advice);
  const length = pass ? t(`billing.pass.${pass.cycle}`) : "";
  const price = taka(pass ? pass.price : pdf?.price ?? 0, lang);
  // This many single PDFs cost more than the shortest pass
  const manyPdfs = pdf ? Math.floor(passes[0].price / pdf.price) + 1 : 0;
  const result =
    advice === "free"
      ? { title: t("pricing.helper.freeTitle"), text: [t("pricing.helper.freeText")] }
      : {
          title: trialDays
            ? t("pricing.helper.trialTitle", { days: n(trialDays) })
            : pass
              ? t("pricing.helper.passTitle", { length, price })
              : t("pricing.helper.pdfTitle", { price }),
          text: [
            ...(trialDays ? [t("pricing.helper.trialText")] : []),
            pass ? t("pricing.helper.passText", { length, price }) : t("pricing.helper.pdfText", { price }),
            ...(advice === "pdf" && manyPdfs > 1
              ? [t("pricing.helper.pdfMany", { n: n(manyPdfs), length: t(`billing.pass.${passes[0].cycle}`), price: taka(passes[0].price, lang) })]
              : []),
            ...(advice === "monthly" ? [t("pricing.helper.monthlyMore")] : []),
          ],
        };

  return (
    <section className={className} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-center text-3xl font-bold">{t("pricing.helper.title")}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{t("pricing.helper.text")}</p>
      <Card className="mt-8">
        <CardContent className="space-y-6 pt-4 sm:pt-6">
          {maxResumes >= 0 &&
            question(
              "cvs",
              [
                { value: "few", label: t("pricing.helper.cvsFew", { n: n(maxResumes) }) },
                { value: "many", label: t("pricing.helper.cvsMany", { n: n(maxResumes) }) },
              ],
              t("pricing.helper.cvs")
            )}
          {question(
            "tools",
            [
              { value: "no", label: t("pricing.helper.toolsNo") },
              { value: "yes", label: t("pricing.helper.toolsYes") },
            ],
            t("pricing.helper.tools", { n: n(maxAiRequests) })
          )}
          {freeCovers &&
            question(
              "line",
              [
                { value: "fine", label: t("pricing.helper.lineFine") },
                { value: "remove", label: t("pricing.helper.lineRemove") },
              ],
              t("pricing.helper.line"),
              <a href={lineHref} className="inline-block py-1 text-sm text-primary underline underline-offset-2 dark:text-blue-400">
                {t("pricing.helper.lineSee")}
              </a>
            )}
          {given.cvs && given.tools && !freeCovers &&
            question(
              "time",
              [
                { value: "weekly", label: t("pricing.helper.timeWeek") },
                { value: "monthly", label: t("pricing.helper.timeMonths") },
                ...(yearMonths > 0 && yearMonths <= 12 ? [{ value: "yearly" as const, label: t("pricing.helper.timeLong", { n: n(yearMonths) }) }] : []),
              ],
              t("pricing.helper.time")
            )}

          <div role="status" className="rounded-lg border border-border bg-background p-4">
            {advice ? (
              <>
                <p className="text-lg font-semibold">{result.title}</p>
                {result.text.map((line) => (
                  <p key={line} className="mt-1 text-sm">{line}</p>
                ))}
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  {advice === "free" ? (
                    <Button className="h-11" asChild>
                      <Link to={startPath}>{t("pricing.getStarted")}</Link>
                    </Button>
                  ) : (
                    <>
                      {trialDays > 0 && (
                        <Button className="h-11" asChild>
                          <Link to={trialPath}>{t("trial.start", { days: n(trialDays) })}</Link>
                        </Button>
                      )}
                      <Button variant={trialDays ? "outline" : "default"} className="h-11" asChild>
                        <Link to={buyPath(pass ? `/dashboard/billing?pass=${pass.cycle}` : `/dashboard/shop?item=${pdf?.slug ?? ""}`)}>
                          {pass ? t("pricing.buyPass", { length, price }) : t("pricing.buyPdf", { price })}
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm">{t("pricing.helper.prompt")}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
