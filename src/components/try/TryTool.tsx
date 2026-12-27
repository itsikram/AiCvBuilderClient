import { memo, useCallback, useDeferredValue, useEffect, useRef, useState, type ComponentProps } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ChevronDown, Eraser, Eye, LayoutTemplate, Lightbulb, Pencil, ShieldCheck } from "lucide-react";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { TEMPLATE_STYLES } from "@/components/resume/templates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { trackEvent } from "@/lib/analytics";
import api from "@/lib/api";
import { confirmAction } from "@/lib/confirm";
import {
  clearDemoDraft,
  emptyDemoDraft,
  filledContent,
  hasTypedText,
  IMPORT_PATH,
  readDemoDraft,
  saveDemoDraft,
  type DemoDraft,
} from "@/lib/demoDraft";
import { authLink } from "@/lib/nextPath";
import type { CvLang } from "@/lib/resume/model";
import { sampleContent } from "@/lib/resume/sampleContent";
import { templateText } from "@/lib/templateText";
import { useTrial } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import type { ResumeContent, SubscriptionPlan, Template } from "@/types";
import { SaveCard } from "./SaveCard";
import { TemplateDialog } from "./TemplateDialog";
import { TryForm } from "./TryForm";

type View = "form" | "preview";

// Redrawing the page is the slow part of typing on a cheap phone: do it only when its data changed
const Sheet = memo(({ content, ...rest }: ComponentProps<typeof ResumePreview>) => <ResumePreview content={filledContent(content)} {...rest} />);
Sheet.displayName = "Sheet";
const NO_THEME: Record<string, string> = {};

const openingDraft = (live: boolean, lang: CvLang, asked: string | null): DemoDraft => {
  const draft = (live && readDemoDraft()) || emptyDemoDraft(lang);
  return live && asked && Object.keys(TEMPLATE_STYLES).includes(asked) ? { ...draft, templateId: asked } : draft;
};

/**
 * The form, the live preview and the way to keep the CV. `live` is false in the prerendered HTML and
 * the first client render, which show the same empty, disabled form: text typed before the page is
 * ready would be lost. The page then mounts this again with the draft kept on this device.
 *
 * The typed text is only ever written to localStorage here, never sent or tracked.
 */
export function TryTool({ live }: { live: boolean }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const toast = useToast((state) => state.add);
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(() => openingDraft(live, lang, params.get("template")));
  const [example, setExample] = useState(false);
  const [view, setView] = useState<View>("form");
  const [choosing, setChoosing] = useState(false);
  const [round, setRound] = useState(0); // a new number restarts the form after Clear
  const started = useRef(false);
  const formScroll = useRef(0);
  const columns = useRef<HTMLDivElement>(null);
  const filled = hasTypedText(draft.content);

  const auth = useAuthStore();
  const signedIn = live && auth.isAuthenticated;
  const premium = signedIn && auth.user?.subscription?.plan === "premium";
  const trial = useTrial(live);
  const templates = useQuery({
    queryKey: ["templates"],
    queryFn: async () => (await api.get("/templates")).data.data as Template[],
    staleTime: 5 * 60_000,
    enabled: live,
  });
  const plans = useQuery({
    queryKey: ["plans"],
    queryFn: async () => (await api.get("/payments/plans")).data.data as SubscriptionPlan[],
    staleTime: 5 * 60_000,
    enabled: live && !signedIn,
  });
  const trialDays = signedIn
    ? trial.data?.available ? trial.data.days : 0
    : plans.data?.find((plan) => plan.slug === "premium")?.trialDays ?? 0;

  const template = live ? templates.data?.find((item) => item.slug === draft.templateId) : undefined;
  const templateName = template && templateText(template, lang).name;
  const premiumLabel = t(trialDays > 0 && !premium ? "tryCv.template.premiumTrial" : "tryCv.template.premium");

  // Keep the copy on this device in step with the form
  const kept = useRef(filled);
  const warned = useRef(false);
  useEffect(() => {
    if (!live) return;
    if (!hasTypedText(draft.content)) {
      // Only when it was emptied here: another tab may hold a CV this one never had
      if (kept.current) clearDemoDraft();
      kept.current = false;
      return;
    }
    kept.current = true;
    if (!saveDemoDraft(draft) && !warned.current) {
      warned.current = true;
      toast(t("tryCv.privacy.notKept"), "error");
    }
  }, [draft, live, t, toast]);

  const setContent = useCallback(
    (recipe: (content: ResumeContent) => ResumeContent) => {
      if (!started.current) {
        started.current = true;
        trackEvent("tool_use", { tool: "try_cv", step: "start" });
      }
      setExample(false);
      setDraft((d) => ({ ...d, content: recipe(d.content) }));
    },
    []
  );

  /** Phones show the form or the CV; going back to the form returns to the field they were in. */
  const show = (next: View) => {
    if (next === view || window.matchMedia("(min-width: 1024px)").matches) return;
    if (next === "preview") formScroll.current = window.scrollY;
    setView(next);
    requestAnimationFrame(() => {
      if (next === "form") window.scrollTo({ top: formScroll.current, behavior: "instant" });
      else columns.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  };

  const showExample = () => {
    setExample(true);
    show("preview");
    trackEvent("tool_use", { tool: "try_cv", step: "example", template: draft.templateId });
  };

  const chooseTemplate = (templateId: string) => {
    setDraft((d) => ({ ...d, templateId }));
    setChoosing(false);
    // In the address too, so a reload or a language switch keeps this design even when nothing is typed yet
    setParams(
      (previous) => {
        previous.set("template", templateId);
        return previous;
      },
      { replace: true, preventScrollReset: true }
    );
  };

  const clear = async () => {
    if (filled) {
      const ok = await confirmAction({
        title: t("tryCv.privacy.confirmTitle"),
        text: t("tryCv.privacy.confirmText"),
        confirmLabel: t("tryCv.privacy.clear"),
        destructive: true,
      });
      if (!ok) return;
    }
    clearDemoDraft();
    setExample(false);
    setDraft((d) => ({ ...emptyDemoDraft(d.language), templateId: d.templateId }));
    setRound((n) => n + 1);
    toast(t("tryCv.privacy.cleared"), "success");
  };

  // Saved here too, so the design and language are carried over even when nothing was typed
  const save = () => {
    saveDemoDraft(draft);
    trackEvent("tool_use", { tool: "try_cv", step: "save", template: draft.templateId });
  };

  // The form stays quick: React draws the CV when it has time between key presses
  const shown = useDeferredValue(draft);
  // The CV gets the design's own colours and fonts when it is saved, so the preview shows them too
  const theme = templates.data?.find((item) => item.slug === shown.templateId)?.defaultTheme ?? NO_THEME;

  return (
    <div>
      {/* Language, design and example */}
      <div className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-6">
        <fieldset className="min-w-0" disabled={!live}>
          <legend className="mb-1 text-sm font-medium">{t("editor.cvLanguage")}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["en", "bn"] as const).map((language) => (
              <label
                key={language}
                className={cn(
                  "relative flex h-11 cursor-pointer items-center justify-center rounded-lg border-2 px-5 text-sm font-medium focus-within:ring-2 focus-within:ring-primary",
                  draft.language === language ? "border-primary! bg-primary/5" : "hover:border-primary/40!"
                )}
              >
                <input
                  type="radio"
                  name="try-cv-language"
                  className="sr-only"
                  checked={draft.language === language}
                  onChange={() => setDraft((d) => ({ ...d, language }))}
                />
                <span lang={language}>{language === "en" ? "English" : "বাংলা"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="min-w-0 lg:max-w-sm">
          <p className="mb-1 text-sm font-medium">{t("tryCv.template.label")}</p>
          <Button
            variant="outline"
            className="h-11 w-full justify-between"
            disabled={!live}
            aria-haspopup="dialog"
            aria-label={templateName ? t("tryCv.template.change", { name: templateName }) : undefined}
            onClick={() => setChoosing(true)}
          >
            <LayoutTemplate className="h-4 w-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-left">{templateName ?? t("tryCv.template.choose")}</span>
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
          </Button>
          {/* Keeps its line while the designs load */}
          <p className={cn("mt-1 min-h-4 text-xs", template?.isPremium ? "text-violet-700 dark:text-violet-300" : "text-muted")}>
            {template && (template.isPremium ? premiumLabel : t("tryCv.template.free"))}
          </p>
        </div>
        <Button variant="secondary" className="h-11 sm:col-span-2 lg:col-span-1 lg:mt-6" disabled={!live} onClick={showExample}>
          <Lightbulb className="h-4 w-4" aria-hidden />
          {t("tryCv.example.show")}
        </Button>
      </div>

      {/* Phones: switch between the form and the CV. At the top, as the cookie notice covers the bottom. */}
      <div className="sticky top-16 z-30 -mx-4 mt-3 bg-background/95 px-4 py-2 lg:hidden">
        <div className="grid grid-cols-2 gap-1 rounded-full border bg-card p-1" role="group" aria-label={t("tryCv.view.label")}>
          {(["form", "preview"] as const).map((name) => (
            <button
              key={name}
              type="button"
              disabled={!live}
              aria-pressed={view === name}
              onClick={() => show(name)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary",
                view === name ? "bg-primary text-white" : "text-muted"
              )}
            >
              {name === "form" ? <Pencil className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
              {t(`tryCv.view.${name}`)}
            </button>
          ))}
        </div>
      </div>

      <div ref={columns} className="mt-2 grid scroll-mt-36 gap-6 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className={cn("min-w-0 space-y-4", view === "preview" && "hidden lg:block")}>
          {/* spellCheck off: Chrome's enhanced spell check sends what is typed to Google */}
          <fieldset key={round} spellCheck={false} className="min-w-0 space-y-4" disabled={!live}>
            <legend className="sr-only">{t("tryCv.form.legend")}</legend>
            <TryForm content={draft.content} setContent={setContent} />
          </fieldset>
          <Button variant="outline" className="h-12 w-full text-base lg:hidden" disabled={!live} onClick={() => show("preview")}>
            <Eye className="h-5 w-5" aria-hidden />
            {t("tryCv.view.preview")}
          </Button>
          <div className="rounded-xl border bg-card p-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-5 w-5 shrink-0 text-green-700 dark:text-green-400" aria-hidden />
              {t("tryCv.privacy.title")}
            </h2>
            <p className="mt-1.5 text-sm text-muted">{t("tryCv.privacy.text")}</p>
            <Button variant="outline" className="mt-3 h-11" disabled={!live} onClick={() => void clear()}>
              <Eraser className="h-4 w-4" aria-hidden />
              {t("tryCv.privacy.clear")}
            </Button>
          </div>
        </div>

        <aside className={cn("min-w-0 space-y-3 lg:sticky lg:top-20 lg:self-start", view === "form" && "hidden lg:block")} aria-labelledby="try-preview">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
            <h2 id="try-preview" className="flex items-center gap-2 text-base font-semibold">
              {t("tryCv.preview.label")}
              {example && <Badge variant="secondary">{t("tryCv.example.badge")}</Badge>}
            </h2>
            {example ? (
              <Button variant="outline" className="h-11" onClick={() => setExample(false)}>
                {t("tryCv.example.back")}
              </Button>
            ) : (
              <Button className="hidden h-11 lg:inline-flex" asChild>
                <Link to={signedIn ? IMPORT_PATH : authLink("/register", { next: IMPORT_PATH })} onClick={save}>
                  {t(signedIn ? "tryCv.save.accountButton" : "tryCv.save.short")}
                </Link>
              </Button>
            )}
          </div>
          <p role="status" className="text-sm text-muted">
            {t(example ? "tryCv.example.note" : filled ? "tryCv.preview.live" : "tryCv.preview.empty")}
          </p>
          {/* Sized like one A4 page from the start. On large screens it fits the window and scrolls inside.
              translate="no": page translators send the text away, and the PDF wouldn't have the translation. */}
          <div
            role="group"
            aria-labelledby="try-preview"
            tabIndex={0}
            translate="no"
            className="mx-auto aspect-[210/297] w-full rounded-lg border bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:w-[min(100%,max(18rem,(100vh_-_13rem)_*_0.707))] lg:overflow-y-auto lg:[scrollbar-gutter:stable]"
            data-nosnippet
          >
            {live ? (
              <Sheet
                content={example ? sampleContent(shown.language) : shown.content}
                templateId={shown.templateId}
                theme={theme}
                language={shown.language}
                watermark={!premium}
              />
            ) : (
              <Skeleton className="aspect-[210/297] w-full rounded-lg" />
            )}
          </div>
        </aside>
      </div>

      <div className="mt-8">
        <SaveCard
          signedIn={signedIn}
          premium={premium}
          premiumDesign={template?.isPremium ? templateName : undefined}
          trialDays={trialDays}
          onSave={save}
        />
      </div>

      <TemplateDialog
        open={choosing}
        onOpenChange={setChoosing}
        templates={templates.data}
        failed={templates.isError}
        onRetry={() => void templates.refetch()}
        selected={draft.templateId}
        language={draft.language}
        premiumLabel={premiumLabel}
        onChoose={chooseTemplate}
      />
    </div>
  );
}
