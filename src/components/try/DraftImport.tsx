import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTrial } from "@/lib/trial";
import { importDemoDraft, type ImportOutcome, type ImportState } from "./importDraft";

/**
 * /dashboard/resumes/new?draft=1: saves the CV started on /try to the account and opens it in the
 * editor. `fallback` is the normal "new CV" form, for when there is no draft on this device.
 */
export function DraftImport({ fallback }: { fallback: ReactNode }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<ImportOutcome | null>(null);
  const trial = useTrial(outcome?.kind === "limit");

  useEffect(() => {
    let stopped = false;
    void importDemoDraft(queryClient).then((result) => {
      if (!stopped) setOutcome(result);
    });
    return () => {
      stopped = true;
    };
  }, [attempt, queryClient]);

  if (!outcome) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border bg-card p-8 text-center" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <h1 className="text-lg font-semibold">{t("tryCv.import.working")}</h1>
        <p className="text-sm text-muted">{t("tryCv.import.workingText")}</p>
      </div>
    );
  }
  if (outcome.kind === "empty") return fallback;
  if (outcome.kind === "done") {
    const { id, swap, textPending } = outcome;
    const state: ImportState | undefined = swap || textPending ? { importNotice: { swap, textPending } } : undefined;
    return <Navigate to={`/dashboard/resumes/${id}`} replace state={state} />;
  }

  const full = outcome.kind === "limit";
  const retry = () => {
    setOutcome(null);
    setAttempt((n) => n + 1);
  };
  return (
    <div className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center" role="alert">
      <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-amber-500" aria-hidden />
      <h1 className="text-lg font-semibold">{t(full ? "tryCv.import.limitTitle" : "tryCv.import.failedTitle")}</h1>
      <p className="mt-2 text-muted">{t(full ? "tryCv.import.limitText" : "tryCv.import.failedText")}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {full && (
          <Button className="h-11" asChild>
            <Link to="/dashboard/resumes">{t("tryCv.import.myCvs")}</Link>
          </Button>
        )}
        {full && (
          <Button variant="outline" className="h-11" asChild>
            <Link to="/dashboard/billing">{t(trial.data?.available ? "tryCv.import.trial" : "tryCv.import.premium")}</Link>
          </Button>
        )}
        <Button variant={full ? "outline" : "default"} className="h-11" onClick={retry}>
          {t("common.retry")}
        </Button>
        {!full && (
          <Button variant="outline" className="h-11" onClick={() => setOutcome({ kind: "empty" })}>
            {t("tryCv.import.skip")}
          </Button>
        )}
      </div>
    </div>
  );
}
