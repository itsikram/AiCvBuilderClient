import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ResumePreview } from "@/components/resume/ResumePreview";
import type { ResumeContent } from "@/types";
import type { CvLang } from "@/lib/resume/model";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";

interface Preview {
  Sheet: typeof ResumePreview;
  content: (lang: CvLang) => ResumeContent;
}

/** A free template, so the page is one anyone can make. Skills end it, close to the line being shown. */
const TEMPLATE = "modern-ats";
const SECTION_ORDER = ["objective", "experience", "education", "training", "personalDetails", "languages", "skills"];

/**
 * How much taller the free CV is, in px: the line itself (7.5pt) and the gap above it, less the space
 * that would close the last section anyway. Lets both strips show the same text at the same height.
 */
const LINE_SPACE = 25;

const PLANS = ["free", "premium"] as const;

/**
 * What money changes on the paper: one example CV as a free and as a Premium PDF, first the whole page
 * and then its end at the size the PDF is drawn. Both are the markup the PDF is made from, not a mock-up.
 */
export function PdfCompare({ id, className }: { id?: string; className?: string }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const box = useRef<HTMLDivElement>(null);
  // The CV renderer loads only when this scrolls near the screen; the boxes keep their size meanwhile
  const [preview, setPreview] = useState<Preview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    let stopped = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        Promise.all([import("@/components/resume/ResumePreview"), import("@/lib/resume/sampleContent")]).then(
          ([{ ResumePreview: Sheet }, { sampleContent }]) => {
            if (!stopped) setPreview({ Sheet, content: sampleContent });
          },
          () => {
            if (!stopped) setFailed(true);
          }
        );
      },
      { rootMargin: "300px" }
    );
    observer.observe(element);
    return () => {
      stopped = true;
      observer.disconnect();
    };
  }, []);

  const sheet = (plan: (typeof PLANS)[number], mode: "fit" | "print") =>
    preview && (
      <preview.Sheet
        content={preview.content(lang)}
        templateId={TEMPLATE}
        sectionOrder={SECTION_ORDER}
        language={lang}
        watermark={plan === "free"}
        mode={mode}
      />
    );

  return (
    <section id={id} className={cn("scroll-mt-24", className)} aria-labelledby="pdf-compare-title">
      <h2 id="pdf-compare-title" className="text-center text-3xl font-bold">{t("pricing.pdfCompare.title")}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-muted">{t("pricing.pdfCompare.text", { line: t("cv.watermark") })}</p>

      {!failed && (
        <div ref={box}>
          <h3 className="mt-8 text-center font-semibold">{t("pricing.pdfCompare.pageTitle")}</h3>
          <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-4">
            {PLANS.map((plan) => (
              <figure key={plan}>
                <div className={cn("aspect-[210/297] w-full overflow-hidden rounded border border-border", preview ? "bg-white" : "bg-secondary")} aria-hidden inert>
                  {sheet(plan, "fit")}
                </div>
                <figcaption className="mt-2 text-center text-sm font-medium">{t(`pricing.pdfCompare.${plan}`)}</figcaption>
              </figure>
            ))}
          </div>

          <h3 className="mt-8 text-center font-semibold">{t("pricing.pdfCompare.zoomTitle")}</h3>
          <div className="mt-3 space-y-4">
            {PLANS.map((plan) => (
              <figure key={plan}>
                <figcaption className="mb-2 text-sm font-medium">{t(`pricing.pdfCompare.${plan}`)}</figcaption>
                <div className={cn("relative h-44 overflow-hidden rounded-lg border border-border", preview ? "bg-white" : "bg-secondary")} aria-hidden inert>
                  {/* Anchored to the bottom, so the end of the CV shows whatever its length. Narrow
                      screens see the middle of the page, faded at the sides where it is cut */}
                  <div className="absolute left-1/2 w-[210mm] -translate-x-1/2" style={{ bottom: plan === "free" ? 0 : LINE_SPACE }}>
                    {sheet(plan, "print")}
                  </div>
                  {preview && (
                    <>
                      <div className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-white to-transparent md:hidden" />
                      <div className="absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-white to-transparent md:hidden" />
                    </>
                  )}
                </div>
              </figure>
            ))}
          </div>
        </div>
      )}

      <p className="mx-auto mt-4 max-w-2xl text-center text-sm text-muted">{t("pricing.pdfCompare.note")}</p>
    </section>
  );
}
