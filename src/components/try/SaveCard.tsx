import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { IMPORT_PATH } from "@/lib/demoDraft";
import { authLink } from "@/lib/nextPath";
import { localNumber } from "@/lib/trial";
import { useLang } from "@/lib/useLang";

interface Props {
  signedIn: boolean;
  /** Has Premium already, so any design can be saved and the PDF has no footer line */
  premium: boolean;
  /** Name of the design when it is a Premium one */
  premiumDesign?: string;
  /** Length of the free trial this visitor can still have; 0 when there is none */
  trialDays: number;
  /** Stores the draft for the page these links open */
  onSave: () => void;
}

// Long labels in both languages have to wrap at 360px
const WRAP = "h-auto min-h-12 whitespace-normal py-2 text-center text-base";
const LINK = "font-medium text-primary underline underline-offset-2 dark:text-blue-400";

/** What it takes to keep the CV: a free account, what its PDF looks like, and what a Premium design needs. */
export function SaveCard({ signedIn, premium, premiumDesign, trialDays, onSave }: Props) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const needsPremium = Boolean(premiumDesign) && !premium;
  const days = localNumber(trialDays, lang);
  const offerTrial = needsPremium && trialDays > 0;

  return (
    <section aria-labelledby="try-save" className="rounded-xl border-2 border-primary/30! bg-primary/5 p-5 sm:p-6">
      <h2 id="try-save" className="text-xl font-bold">
        {t(signedIn ? "tryCv.save.accountTitle" : "tryCv.save.title")}
      </h2>
      <p className="mt-1.5 max-w-3xl text-muted">{t(signedIn ? "tryCv.save.accountText" : "tryCv.save.text")}</p>
      {needsPremium && (
        <p className="mt-3 max-w-3xl rounded-lg border bg-background p-3 text-sm">
          {t(offerTrial ? "tryCv.save.trialNote" : "tryCv.save.premiumNote", { name: premiumDesign, days })}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {!signedIn && offerTrial && (
          <Button variant="gradient" size="lg" className={WRAP} asChild>
            <Link to={authLink("/register", { next: IMPORT_PATH, trial: true })} onClick={onSave}>
              {t("tryCv.save.trialButton", { days })}
            </Link>
          </Button>
        )}
        <Button variant={!signedIn && offerTrial ? "outline" : "gradient"} size="lg" className={WRAP} asChild>
          <Link to={signedIn ? IMPORT_PATH : authLink("/register", { next: IMPORT_PATH })} onClick={onSave}>
            {t(signedIn ? "tryCv.save.accountButton" : "tryCv.save.button")}
          </Link>
        </Button>
        {signedIn && needsPremium && (
          <Button variant="outline" size="lg" className={WRAP} asChild>
            <Link to="/dashboard/billing">{t(offerTrial ? "tryCv.save.accountTrial" : "tryCv.save.accountPremium")}</Link>
          </Button>
        )}
      </div>
      {!signedIn && (
        <p className="mt-4 text-sm">
          {t("tryCv.save.hasAccount")}{" "}
          <Link to={authLink("/login", { next: IMPORT_PATH })} onClick={onSave} className={LINK}>
            {t("tryCv.save.login")}
          </Link>
        </p>
      )}
      {!premium && !needsPremium && <p className="mt-3 max-w-3xl text-sm text-muted">{t("tryCv.save.pdf")}</p>}
    </section>
  );
}
