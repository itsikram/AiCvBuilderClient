import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { TemplateThumb } from "@/components/resume/TemplateThumb";
import type { CvLang } from "@/lib/resume/model";
import { sampleContent } from "@/lib/resume/sampleContent";
import { templateText } from "@/lib/templateText";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";
import type { Template } from "@/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: Template[] | undefined;
  failed: boolean;
  onRetry: () => void;
  selected: string;
  language: CvLang;
  /** "Premium, included in the free trial", or just "Premium" when no trial is on offer */
  premiumLabel: string;
  onChoose: (slug: string) => void;
}

// Same values on every render, so the memoised thumbnails don't redraw
const NO_THEME: Record<string, string> = {};
const DEFAULT_ORDER: string[] = [];

/** Every design, free ones first. The thumbnails show the example CV, so typing never redraws 44 pages. */
export function TemplateDialog({ open, onOpenChange, templates, failed, onRetry, selected, language, premiumLabel, onChoose }: Props) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const groups = [
    { key: "free", title: t("tryCv.template.freeTitle"), items: templates?.filter((template) => !template.isPremium) ?? [] },
    { key: "premium", title: t("tryCv.template.premiumTitle"), items: templates?.filter((template) => template.isPremium) ?? [] },
  ].filter((group) => group.items.length);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t("tryCv.template.dialogTitle")} description={t("tryCv.template.dialogText")} size="lg">
      {failed && !templates && (
        <div role="alert">
          <p>{t("tryCv.template.loadFailed")}</p>
          <Button variant="outline" className="mt-3 h-11" onClick={onRetry}>
            {t("common.retry")}
          </Button>
        </div>
      )}
      {!failed && !templates && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} className="aspect-[210/297] w-full" />
          ))}
        </div>
      )}
      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.key} aria-labelledby={`try-designs-${group.key}`}>
            <h3 id={`try-designs-${group.key}`} className="mb-3 font-semibold">
              {group.title}
            </h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {group.items.map((template) => {
                const on = template.slug === selected;
                return (
                  <li key={template._id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChoose(template.slug)}
                      className={cn(
                        "relative h-full w-full cursor-pointer overflow-hidden rounded-lg border-2 bg-background text-left align-top focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                        on ? "border-primary!" : "hover:border-primary/50!"
                      )}
                    >
                      <TemplateThumb slug={template.slug} content={sampleContent(language)} theme={template.defaultTheme ?? NO_THEME} sectionOrder={DEFAULT_ORDER} language={language} />
                      <span className="block border-t px-2 py-2">
                        <span className="block text-sm font-medium">{templateText(template, lang).name}</span>
                        <span className={cn("mt-0.5 block text-xs", template.isPremium ? "text-violet-700 dark:text-violet-300" : "text-green-700 dark:text-green-400")}>
                          {template.isPremium ? premiumLabel : t("tryCv.template.free")}
                        </span>
                      </span>
                      {on && (
                        <span className="absolute right-1.5 top-1.5 rounded-full bg-primary p-1 text-white shadow">
                          <Check className="h-4 w-4" aria-hidden />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </Dialog>
  );
}
