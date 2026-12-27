import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertCircle, ArrowRight, Check, CheckCircle2, ClipboardPaste, Lightbulb, ShieldCheck } from "lucide-react";
import { SEO } from "@/components/seo/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics";
import { confirmAction } from "@/lib/confirm";
import { checkCv, matchJob, SAMPLES, type CheckLevel, type CheckResult, type CvReport, type JobMatch } from "@/lib/cvCheck";
import { breadcrumbLd, faqLd, toolLd } from "@/lib/jsonld";
import { localNumber } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";

// Free CV checklist. The page promises that the pasted text stays on the device, so keep it true:
// no request, no storage and no analytics parameter may ever carry the text or anything found in it.

const GROUPS: Array<{ level: CheckLevel; Icon: typeof Check; colour: string }> = [
  { level: "fix", Icon: AlertCircle, colour: "text-red-600 dark:text-red-400" },
  { level: "improve", Icon: Lightbulb, colour: "text-amber-600 dark:text-amber-400" },
  { level: "good", Icon: CheckCircle2, colour: "text-emerald-600 dark:text-emerald-400" },
];

interface Checked {
  report: CvReport;
  /** Null when no job post was pasted */
  match: JobMatch | null;
  sample: boolean;
}

/**
 * A large text box. React never holds the text: it is read when the visitor presses the button, so
 * typing stays quick with a long CV and text pasted before the page finished loading still counts.
 */
function PasteBox({ id, label, hint, placeholder, error, onInput, ref }: {
  id: string;
  label: ReactNode;
  hint: string;
  placeholder: string;
  error?: string;
  onInput: () => void;
  ref: Ref<HTMLTextAreaElement>;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block font-medium">{label}</label>
      <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{hint}</p>
      {/* spellCheck off: Chrome's enhanced spell check sends what is typed to Google.
          autoComplete off: the browser must not bring the text back after a reload. */}
      <textarea
        id={id}
        ref={ref}
        rows={12}
        spellCheck={false}
        autoComplete="off"
        placeholder={placeholder}
        aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
        aria-invalid={error ? true : undefined}
        onInput={onInput}
        className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-base leading-relaxed placeholder:text-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
      />
      <div role="alert">{error && <p id={`${id}-error`} className="mt-1 text-sm text-red-700 dark:text-red-400">{error}</p>}</div>
    </div>
  );
}

/** Pieces of the visitor's own text, or words from the job post. Page translators send text away, so they skip it. */
function Chips({ items }: { items: string[] }) {
  return (
    <ul translate="no" className="mt-2 flex flex-wrap gap-2">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="max-w-full rounded-md border border-border bg-background px-2 py-1 text-sm [overflow-wrap:anywhere]">{item}</li>
      ))}
    </ul>
  );
}

/** One check: what was found, why it matters and, unless it is already good, how to fix it. */
function ResultCard({ check }: { check: CheckResult }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const key = `cvCheck.checks.${check.id}`;
  return (
    <li className="min-w-0 rounded-xl border border-border bg-card p-4">
      <h4 className="font-semibold">{t(`${key}.title`)}</h4>
      <p className="mt-1">
        {t(`${key}.${check.outcome}.found`, { n: localNumber(check.n ?? 0, lang), total: localNumber(check.total ?? 0, lang) })}
      </p>
      {check.examples.length > 0 && <Chips items={check.examples} />}
      <p className="mt-2 text-sm text-muted">
        <span className="font-medium text-foreground">{t("cvCheck.results.why")}</span> {t(`${key}.why`)}
      </p>
      {check.level !== "good" && (
        <p className="mt-2 text-sm">
          <span className="font-medium">{t("cvCheck.results.fix")}</span> {t(`${key}.${check.outcome}.fix`)}
        </p>
      )}
    </li>
  );
}

function JobCard({ match }: { match: JobMatch }) {
  const { t } = useTranslation();
  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-6" aria-labelledby="cv-check-job">
      <h3 id="cv-check-job" className="text-xl font-semibold">{t("cvCheck.match.title")}</h3>
      {match.status !== "ok" ? (
        <p className="mt-2 text-muted">{t(`cvCheck.match.${match.status}`)}</p>
      ) : (
        <>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div className="min-w-0">
              <h4 className="font-medium">{t("cvCheck.match.missing")}</h4>
              {match.missing.length ? <Chips items={match.missing} /> : <p className="mt-2 text-sm text-muted">{t("cvCheck.match.noneMissing")}</p>}
            </div>
            <div className="min-w-0">
              <h4 className="font-medium">{t("cvCheck.match.found")}</h4>
              {match.found.length ? <Chips items={match.found} /> : <p className="mt-2 text-sm text-muted">{t("cvCheck.match.noneFound")}</p>}
            </div>
          </div>
          {match.missing.length > 0 && <p className="mt-4 text-sm">{t("cvCheck.match.advice")}</p>}
          <p className="mt-2 text-sm text-muted">{t(match.mixed ? "cvCheck.match.mixed" : "cvCheck.match.how")}</p>
        </>
      )}
    </section>
  );
}

export default function CvCheckerPage() {
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const cvBox = useRef<HTMLTextAreaElement>(null);
  const jobBox = useRef<HTMLTextAreaElement>(null);
  const resultsTitle = useRef<HTMLHeadingElement>(null);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [problem, setProblem] = useState<Exclude<CvReport["status"], "ok"> | null>(null);
  /** The text changed after the check, so the results below are for the old text */
  const [stale, setStale] = useState(false);

  // The results are below the form, often off the screen on a phone
  useEffect(() => {
    if (!checked) return;
    resultsTitle.current?.focus({ preventScroll: true });
    resultsTitle.current?.scrollIntoView({ block: "start" });
  }, [checked]);

  const edited = () => {
    setProblem(null);
    if (checked) setStale(true);
  };

  const check = () => {
    const cv = cvBox.current?.value ?? "";
    const job = jobBox.current?.value ?? "";
    const report = checkCv(cv);
    setStale(false);
    if (report.status !== "ok") {
      setProblem(report.status);
      setChecked(null);
      cvBox.current?.focus();
      return;
    }
    const sample = cv === SAMPLES[lang].cv;
    setProblem(null);
    setChecked({ report, match: job.trim() ? matchJob(cv, job) : null, sample });
    // That the tool was used, never what was pasted or found
    trackEvent("tool_use", { tool: "cv_checker", sample });
  };

  const fill = (cv: string, job: string) => {
    if (cvBox.current) cvBox.current.value = cv;
    if (jobBox.current) jobBox.current.value = job;
  };

  const showSample = async () => {
    const ownText = [cvBox.current?.value, jobBox.current?.value].some(
      (text) => text?.trim() && !Object.values(SAMPLES).some((sample) => sample.cv === text || sample.job === text)
    );
    if (ownText && !(await confirmAction({ title: t("cvCheck.replace.title"), text: t("cvCheck.replace.text"), confirmLabel: t("cvCheck.replace.confirm") }))) return;
    fill(SAMPLES[lang].cv, SAMPLES[lang].job);
    check();
  };

  const clear = () => {
    fill("", "");
    setChecked(null);
    setProblem(null);
    setStale(false);
    cvBox.current?.focus();
  };

  const steps = t("cvCheck.steps", { returnObjects: true }) as Array<{ name: string; text: string }>;
  const faqs = t("cvCheck.faqs", { returnObjects: true }) as Array<{ q: string; a: string }>;
  const limits = t("cvCheck.limits", { returnObjects: true }) as string[];
  const features = t("cvCheck.features", { returnObjects: true }) as string[];
  const report = checked?.report;

  return (
    <>
      <SEO
        title={t("cvCheck.seoTitle")}
        description={t("cvCheck.seoDescription")}
        jsonLd={[
          breadcrumbLd([
            { name: t("nav.home"), path: lp("/") },
            { name: t("cvCheck.label"), path: lp("/cv-checker") },
          ]),
          toolLd({
            name: t("cvCheck.label"),
            description: t("cvCheck.seoDescription"),
            path: lp("/cv-checker"),
            features,
            lang,
            offers: [{ name: t("cvCheck.label"), price: 0 }],
          }),
          faqLd(faqs),
        ]}
      />
      <section className="py-10 md:py-14">
        <div className="container mx-auto max-w-5xl px-4">
          <h1 className="text-3xl font-bold md:text-4xl">{t("cvCheck.h1")}</h1>
          <p className="mt-3 max-w-3xl text-lg text-muted">{t("cvCheck.intro")}</p>
          <p className="mt-3 max-w-3xl text-sm">{t("cvCheck.notAi")}</p>

          <Card className="mt-8">
            <CardContent className="pt-4 sm:pt-6">
              <p className="mb-5 flex gap-2 text-sm">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                {t("cvCheck.privacy")}
              </p>
              <div className="grid gap-6 lg:grid-cols-2">
                <PasteBox
                  id="cv-check-cv"
                  ref={cvBox}
                  label={t("cvCheck.form.cv")}
                  hint={t("cvCheck.form.cvHint")}
                  placeholder={t("cvCheck.form.cvPlaceholder")}
                  error={problem ? t(`cvCheck.problem.${problem}`) : undefined}
                  onInput={edited}
                />
                <PasteBox
                  id="cv-check-post"
                  ref={jobBox}
                  label={
                    <>
                      {t("cvCheck.form.job")} <span className="font-normal text-muted">({t("common.optional")})</span>
                    </>
                  }
                  hint={t("cvCheck.form.jobHint")}
                  placeholder={t("cvCheck.form.jobPlaceholder")}
                  onInput={edited}
                />
              </div>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button size="lg" onClick={check}>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {t("cvCheck.form.check")}
                </Button>
                <Button variant="outline" size="lg" className="px-5" onClick={() => void showSample()}>
                  <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                  {t("cvCheck.form.sample")}
                </Button>
                <Button variant="ghost" size="lg" className="px-5" onClick={clear}>{t("cvCheck.form.clear")}</Button>
              </div>
              <p className="mt-3 text-sm text-muted">{t("cvCheck.form.sampleNote")}</p>
            </CardContent>
          </Card>

          <section className="mt-10" aria-labelledby="cv-check-results">
            <h2 id="cv-check-results" ref={resultsTitle} tabIndex={-1} className="scroll-mt-24 text-2xl font-semibold focus:outline-none">
              {t("cvCheck.results.title")}
            </h2>
            <div role="status" className="mt-2 space-y-2">
              {report ? (
                <p className="text-lg font-medium">
                  {t("cvCheck.results.summary", { passed: localNumber(report.passed, lang), total: localNumber(report.checks.length, lang) })}
                </p>
              ) : (
                <p className="text-muted">{t("cvCheck.results.empty")}</p>
              )}
              {stale && <p className="text-sm text-amber-700 dark:text-amber-400">{t("cvCheck.results.stale")}</p>}
            </div>

            {checked && report && (
              <>
                <div className="mt-2 max-w-3xl space-y-2 text-sm text-muted">
                  {checked.sample && <p>{t("cvCheck.results.sample")}</p>}
                  {report.flat && <p>{t("cvCheck.results.flat")}</p>}
                  {report.truncated && <p>{t("cvCheck.results.truncated")}</p>}
                </div>
                <div className="mt-6 space-y-8">
                  {GROUPS.map(({ level, Icon, colour }) => {
                    const checks = report.checks.filter((item) => item.level === level);
                    if (!checks.length) return null;
                    return (
                      <section key={level} aria-labelledby={`cv-check-${level}`}>
                        <h3 id={`cv-check-${level}`} className="flex items-center gap-2 text-xl font-semibold">
                          <Icon className={cn("h-5 w-5 shrink-0", colour)} aria-hidden="true" />
                          {t(`cvCheck.results.groups.${level}`)} ({localNumber(checks.length, lang)})
                        </h3>
                        <p className="mt-1 text-sm text-muted">{t(`cvCheck.results.groupTexts.${level}`)}</p>
                        <ul className="mt-3 grid gap-3 md:grid-cols-2">
                          {checks.map((item) => (
                            <ResultCard key={item.id} check={item} />
                          ))}
                        </ul>
                      </section>
                    );
                  })}
                  {checked.match ? <JobCard match={checked.match} /> : <p className="text-sm text-muted">{t("cvCheck.match.add")}</p>}
                </div>
              </>
            )}
          </section>

          <section className="mt-12" aria-labelledby="cv-check-next">
            <h2 id="cv-check-next" className="text-2xl font-semibold">{t("cvCheck.next.title")}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col rounded-2xl border border-primary/30! bg-primary/5 p-5 sm:p-6">
                <h3 className="text-lg font-semibold">{t("cvCheck.next.tryTitle")}</h3>
                <p className="mb-4 mt-1 text-muted">{t("cvCheck.next.tryText")}</p>
                <Button size="lg" className="mt-auto h-auto min-h-12 whitespace-normal px-5 py-2 sm:self-start" asChild>
                  <Link to={lp("/try")}>
                    {t("cvCheck.next.tryButton")}
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              <div className="flex flex-col rounded-2xl border border-border p-5 sm:p-6">
                <h3 className="text-lg font-semibold">{t("cvCheck.next.atsTitle")}</h3>
                <p className="mb-4 mt-1 text-muted">{t("cvCheck.next.atsText")}</p>
                <Button variant="outline" size="lg" className="mt-auto h-auto min-h-12 whitespace-normal px-5 py-2 sm:self-start" asChild>
                  <Link to={lp("/ai-ats-checker")}>{t("cvCheck.next.atsButton")}</Link>
                </Button>
              </div>
            </div>
          </section>

          <section className="mt-12 max-w-3xl" aria-labelledby="cv-check-how">
            <h2 id="cv-check-how" className="text-2xl font-semibold">{t("cvCheck.howTitle")}</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted">
              {steps.map((step) => (
                <li key={step.name}>
                  <span className="font-medium text-foreground">{step.name}:</span> {step.text}
                </li>
              ))}
            </ol>
            <h3 className="mt-6 font-semibold">{t("cvCheck.featuresTitle")}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>

          <section className="mt-10 max-w-3xl" aria-labelledby="cv-check-limits">
            <h2 id="cv-check-limits" className="text-2xl font-semibold">{t("cvCheck.limitsTitle")}</h2>
            <p className="mt-3 text-muted">{t("cvCheck.limitsText")}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              {limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </section>

          <section className="mt-10 max-w-3xl" aria-labelledby="cv-check-faq">
            <h2 id="cv-check-faq" className="text-2xl font-semibold">{t("landing.faqTitle")}</h2>
            <div className="mt-4 space-y-3">
              {faqs.map((faq) => (
                <details key={faq.q} className="rounded-xl border border-border p-4">
                  <summary className="cursor-pointer font-medium">{faq.q}</summary>
                  <p className="mt-2 text-muted">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
