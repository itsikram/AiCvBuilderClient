import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { SEO } from "@/components/seo/SEO";
import { TryTool } from "@/components/try/TryTool";
import { breadcrumbLd, faqLd, toolLd } from "@/lib/jsonld";
import { useHydrated } from "@/lib/useHydrated";
import { useLang } from "@/lib/useLang";

const LINK = "text-primary underline underline-offset-2 dark:text-blue-400";

/** Make a CV before having an account. Saving it continues at /dashboard/resumes/new?draft=1 (DraftImport). */
export default function TryCvPage() {
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const hydrated = useHydrated();
  const facts = t("tryCv.facts", { returnObjects: true }) as string[];
  const steps = t("tryCv.steps", { returnObjects: true }) as Array<{ name: string; text: string }>;
  const faqs = t("tryCv.faqs", { returnObjects: true }) as Array<{ q: string; a: string }>;

  return (
    <>
      <SEO
        title={t("tryCv.seoTitle")}
        description={t("tryCv.seoDescription")}
        jsonLd={[
          breadcrumbLd([
            { name: t("nav.home"), path: lp("/") },
            { name: t("tryCv.h1"), path: lp("/try") },
          ]),
          toolLd({ name: t("tryCv.h1"), description: t("tryCv.intro"), path: lp("/try"), features: facts, lang }),
          faqLd(faqs),
        ]}
      />
      <section className="py-10 md:py-14">
        <div className="container mx-auto max-w-6xl px-4">
          <h1 className="text-3xl font-bold md:text-4xl">{t("tryCv.h1")}</h1>
          <p className="mt-3 max-w-3xl text-lg text-muted">{t("tryCv.intro")}</p>
          <ul className="mt-4 flex flex-col gap-2 text-sm font-medium sm:flex-row sm:flex-wrap sm:gap-x-6">
            {facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
                {fact}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            {/* After hydration (and in the other language) it starts again with the draft kept on this device */}
            <TryTool key={hydrated ? lang : "server"} live={hydrated} />
          </div>

          <section className="mt-14 max-w-3xl" aria-labelledby="try-how">
            <h2 id="try-how" className="text-2xl font-semibold">{t("tryCv.howTitle")}</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted">
              {steps.map((step) => (
                <li key={step.name}>
                  <span className="font-medium text-foreground">{step.name}:</span> {step.text}
                </li>
              ))}
            </ol>
          </section>
          <section className="mt-10 max-w-3xl" aria-labelledby="try-faq">
            <h2 id="try-faq" className="text-2xl font-semibold">{t("landing.faqTitle")}</h2>
            <div className="mt-4 space-y-3">
              {faqs.map((faq) => (
                <details key={faq.q} className="rounded-xl border border-border p-4">
                  <summary className="cursor-pointer font-medium">{faq.q}</summary>
                  <p className="mt-2 text-muted">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
          <p className="mt-10 flex flex-col gap-3 text-sm sm:flex-row sm:gap-6">
            <Link to={lp("/templates")} className={LINK}>
              {t("tryCv.templatesLink")}
            </Link>
            <Link to={lp("/cv-checker")} className={LINK}>
              {t("tryCv.checkerLink")}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
