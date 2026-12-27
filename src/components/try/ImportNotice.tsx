import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { templateText } from "@/lib/templateText";
import { localNumber, useTrial } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import type { Template } from "@/types";
import type { ImportState } from "./importDraft";

interface Props {
  templates: Template[] | undefined;
  /** The CV's design now: once it is changed, the note about the swap is out of date */
  templateId: string;
  /** Whether the editor is still offering the text that couldn't be sent */
  textPending: boolean;
}

/** In the editor, right after a CV from /try was saved: why the design changed, or that the text still has to be put in. */
export function ImportNotice({ templates, templateId, textPending }: Props) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const navigate = useNavigate();
  const notice = (useLocation().state as ImportState | null)?.importNotice;
  const pending = Boolean(notice?.textPending) && textPending;
  // First the text, then the design. The names come with the list of designs.
  const swap = !pending && notice?.swap?.used === templateId && templates ? notice.swap : undefined;
  const trial = useTrial(swap?.reason === "premium");
  if (!swap && !pending) return null;

  const nameOf = (slug: string) => {
    const template = templates?.find((item) => item.slug === slug);
    return template ? templateText(template, lang).name : slug;
  };
  const names = { name: nameOf(swap?.wanted ?? ""), used: nameOf(templateId) };
  const step = t("editor.steps.design");
  return (
    <div className="flex items-start gap-2 rounded-xl border border-amber-300! bg-amber-50 py-2 pl-4 pr-2 text-sm text-amber-900" role="status">
      <div className="min-w-0 flex-1 space-y-1.5 py-1.5">
        {pending && <p>{t("tryCv.import.textPending", { button: t("editor.restore") })}</p>}
        {swap && (
          <p>
            {t(`tryCv.swap.${swap.reason}`, names)}
            {/* Not after a failed save: then they may have discarded the text instead of restoring it */}
            {!notice?.textPending && <> {t("tryCv.swap.textHere")}</>}
          </p>
        )}
        {swap?.reason === "premium" && (
          <p>
            {trial.data?.available
              ? t("tryCv.swap.howTrial", { ...names, step, days: localNumber(trial.data.days, lang) })
              : t("tryCv.swap.how", { ...names, step })}{" "}
            <Link to="/dashboard/billing" className="font-medium underline underline-offset-2">
              {t(trial.data?.available ? "tryCv.swap.trialLink" : "tryCv.swap.premiumLink")}
            </Link>
          </p>
        )}
      </div>
      <Button variant="ghost" size="icon" className="shrink-0 hover:bg-amber-100" aria-label={t("common.close")} onClick={() => navigate(".", { replace: true, state: null })}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
