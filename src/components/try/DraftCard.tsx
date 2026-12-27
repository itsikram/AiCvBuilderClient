import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { confirmAction } from "@/lib/confirm";
import { clearDemoDraft, hasTypedText, IMPORT_PATH, readDemoDraft } from "@/lib/demoDraft";

/** On the dashboard: the CV started on /try before signing up, when it is still on this device. */
export function DraftCard() {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(readDemoDraft);
  if (!draft || !hasTypedText(draft.content)) return null;
  const { fullName, jobTitle } = draft.content.personalInfo;

  const discard = async () => {
    const ok = await confirmAction({
      title: t("tryCv.card.discardTitle"),
      text: t("tryCv.card.discardText"),
      confirmLabel: t("tryCv.card.discard"),
      destructive: true,
    });
    if (!ok) return;
    clearDemoDraft();
    setDraft(null);
  };

  return (
    <Card className="border-primary/30!">
      <CardContent className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:pt-6">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{t("tryCv.card.title")}</h2>
          {(fullName || jobTitle) && <p translate="no" className="mt-0.5 truncate text-lg">{[fullName, jobTitle].filter(Boolean).join(" · ")}</p>}
          <p className="mt-1 text-sm text-muted">{t("tryCv.card.text")}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button className="h-11" asChild>
            <Link to={IMPORT_PATH}>
              {t("tryCv.card.continue")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="h-11" onClick={() => void discard()}>
            {t("tryCv.card.discard")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
