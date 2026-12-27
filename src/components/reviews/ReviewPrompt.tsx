import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMyReview } from "@/lib/reviews";
import { useAuthStore } from "@/store/authStore";

// Holds the id of the user who said no, so someone else on a shared computer is still asked
const DISMISSED_KEY = "review-prompt-dismissed";

const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED_KEY);
  } catch {
    return null;
  }
};

/**
 * Invites a user who made a CV and hasn't reviewed the site yet. A quiet card in the dashboard, never
 * a pop-up, that asks for good and bad experiences alike; "No, thanks" is remembered on this device.
 */
export function ReviewPrompt() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const [dismissedBy, setDismissedBy] = useState(readDismissed);
  const wanted = !!user && user.role !== "admin" && dismissedBy !== user.id;
  const { data } = useMyReview(wanted);
  if (!user || !wanted || data?.eligibility !== "ok" || data.review) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, user.id);
    } catch {
      /* storage unavailable: hidden for this visit only */
    }
    setDismissedBy(user.id);
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
        <div className="flex items-start gap-3">
          <MessageSquare className="mt-0.5 h-6 w-6 shrink-0 text-primary dark:text-blue-400" aria-hidden />
          <div>
            <h2 className="font-semibold">{t("reviews.prompt.title")}</h2>
            <p className="text-sm text-muted">{t("reviews.prompt.text")}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" className="h-11" asChild>
            <Link to="/dashboard/review">{t("reviews.prompt.write")}</Link>
          </Button>
          <Button variant="ghost" className="h-11" onClick={dismiss}>
            {t("reviews.prompt.dismiss")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
