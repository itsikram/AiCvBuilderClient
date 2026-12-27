import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { isAxiosError } from "axios";
import { Check, CheckCircle2, Clock, EyeOff, Pencil, Star, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TextAreaField, TextField } from "@/components/editor/fields";
import { Stars } from "@/components/reviews/CustomerReviews";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import { confirmAction } from "@/lib/confirm";
import {
  languageOf,
  REVIEW_LIMITS,
  reviewProblems,
  tidyReviewText,
  useDeleteReview,
  useMyReview,
  useSaveReview,
  type MyReview,
  type ReviewDraft,
  type ReviewStatus,
} from "@/lib/reviews";
import { localNumber } from "@/lib/trial";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

const errorClass = "text-sm text-red-700 dark:text-red-400";
const linkClass = "font-medium text-primary underline-offset-4 hover:underline dark:text-blue-400";

// The review and its form replace each other, which would drop keyboard focus: the new heading takes it
const takeFocus = (node: HTMLElement | null) => node?.focus();

/** The signed-in user's one review of the site: write it, see whether it is shown, change or delete it. */
export default function ReviewPage() {
  const { t } = useTranslation();
  const { data, isError, isFetching, refetch } = useMyReview();
  const [editing, setEditing] = useState(false);
  const [formClosed, setFormClosed] = useState(false);

  const closeForm = () => {
    setEditing(false);
    setFormClosed(true);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("reviews.page.title")}</h1>
        <p className="text-muted">{t("reviews.page.intro")}</p>
      </div>

      {!data ? (
        isError ? (
          <Card>
            <CardContent className="space-y-3 pt-4 sm:pt-6">
              <p role="alert">{t("reviews.page.loadFailed")}</p>
              <Button variant="outline" className="h-11" disabled={isFetching} onClick={() => void refetch()}>
                {t("common.retry")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Skeleton className="h-80 w-full" />
        )
      ) : data.review && !editing ? (
        <SavedReview review={data.review} canEdit={data.eligibility === "ok"} takesFocus={formClosed} onEdit={() => setEditing(true)} />
      ) : data.eligibility === "ok" ? (
        <ReviewForm review={data.review} onClose={closeForm} />
      ) : (
        <Card>
          <CardContent className="space-y-3 pt-4 sm:pt-6">
            <h2 className="text-lg font-semibold">{t(data.eligibility === "admin" ? "reviews.page.adminTitle" : "reviews.page.noCvTitle")}</h2>
            <p className="text-muted">{t(data.eligibility === "admin" ? "reviews.page.adminText" : "reviews.page.noCvText")}</p>
            <Button variant={data.eligibility === "admin" ? "outline" : "gradient"} className="h-11" asChild>
              {data.eligibility === "admin" ? (
                <Link to="/admin/reviews">{t("reviews.page.adminLink")}</Link>
              ) : (
                <Link to="/dashboard/resumes/new">{t("reviews.page.noCvLink")}</Link>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

const STATUS_ICONS: Record<ReviewStatus, typeof Clock> = { pending: Clock, published: CheckCircle2, hidden: EyeOff };

/** The saved review, and whether it is waiting, shown or hidden (and why). */
function SavedReview({ review, canEdit, takesFocus, onEdit }: { review: MyReview; canEdit: boolean; takesFocus: boolean; onEdit: () => void }) {
  const { t } = useTranslation();
  const { lang, lp } = useLang();
  const toast = useToast();
  const remove = useDeleteReview();
  const Icon = STATUS_ICONS[review.status];

  const confirmDelete = async () => {
    const ok = await confirmAction({
      title: t("reviews.mine.deleteTitle"),
      text: t("reviews.mine.deleteText"),
      confirmLabel: t("common.delete"),
      destructive: true,
    });
    if (!ok) return;
    try {
      await remove.mutateAsync();
      toast.add(t("reviews.mine.deleted"), "success");
    } catch (error) {
      toast.add(getErrorMessage(error, t("reviews.mine.deleteFailed")), "error");
    }
  };

  return (
    <Card>
      <CardContent className="space-y-5 pt-4 sm:pt-6">
        <div className="flex items-start gap-3">
          <Icon
            className={cn("mt-0.5 h-6 w-6 shrink-0", review.status === "published" ? "text-green-700 dark:text-green-400" : "text-muted")}
            aria-hidden
          />
          <div className="space-y-1">
            <h2 ref={takesFocus ? takeFocus : undefined} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
              {t(`reviews.mine.status.${review.status}`)}
            </h2>
            {review.status === "hidden" ? (
              <>
                <p>{t(`reviews.mine.reasons.${review.hiddenReason ?? "unknown"}`)}</p>
                <p className="text-sm text-muted">
                  {t("reviews.mine.hiddenHelp")}{" "}
                  <Link to={lp("/contact")} className={linkClass}>
                    {t("reviews.mine.contact")}
                  </Link>
                </p>
              </>
            ) : (
              <p className="text-sm text-muted">{t(`reviews.mine.help.${review.status}`)}</p>
            )}
          </div>
        </div>

        <figure className="rounded-lg border border-border p-4">
          <Stars rating={review.rating} label={t("reviews.stars", { n: localNumber(review.rating, lang) })} />
          <blockquote lang={review.language} className="mt-2 whitespace-pre-line break-words">
            {review.text}
          </blockquote>
          <figcaption className="mt-3 break-words text-sm">
            <span lang={languageOf(review.displayName)} className="font-semibold">
              {review.displayName}
            </span>
            {review.detail && (
              <span lang={languageOf(review.detail)} className="text-muted">
                {" "}
                · {review.detail}
              </span>
            )}
          </figcaption>
        </figure>

        {review.reply && (
          <div className="rounded-lg bg-secondary/60 p-4 text-sm">
            <p className="font-medium">{t("reviews.reply")}</p>
            <p lang={languageOf(review.reply)} className="mt-1 whitespace-pre-line break-words">
              {review.reply}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Button variant="outline" className="h-11" disabled={remove.isPending} onClick={onEdit}>
                <Pencil className="h-4 w-4" aria-hidden />
                {t("common.edit")}
              </Button>
            )}
            <Button variant="ghost" className="h-11" disabled={remove.isPending} onClick={() => void confirmDelete()}>
              <Trash2 className="h-4 w-4" aria-hidden />
              {t("common.delete")}
            </Button>
          </div>
          {canEdit && <p className="text-sm text-muted">{t("reviews.mine.editHelp")}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

const RATINGS = [1, 2, 3, 4, 5];

/** Writes the review, or changes it when there is one. */
function ReviewForm({ review, onClose }: { review: MyReview | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const toast = useToast();
  const id = useId();
  const save = useSaveReview();
  const accountName = useAuthStore((state) => state.user?.name ?? "");
  const [draft, setDraft] = useState<ReviewDraft>(() => ({
    rating: review?.rating ?? 0,
    text: review?.text ?? "",
    displayName: review?.displayName ?? accountName.slice(0, REVIEW_LIMITS.name),
    detail: review?.detail ?? "",
    consent: false,
  }));
  // Problems show after the first try to send, and disappear as each one is fixed
  const [tried, setTried] = useState(false);
  const problems = tried ? reviewProblems(draft) : undefined;

  const num = (value: number) => localNumber(value, lang);
  const set = <K extends keyof ReviewDraft>(key: K, value: ReviewDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const problemText = (field: keyof ReviewDraft) => {
    const problem = problems?.[field];
    return problem && t(`reviews.problems.${problem}`, { min: num(REVIEW_LIMITS.textMin), max: num(REVIEW_LIMITS.text) });
  };
  /** A field's hint with its problem first; the field is described by both */
  const hint = (field: keyof ReviewDraft, text: string) => (
    <>
      {problems?.[field] && (
        <span role="alert" className={cn("mb-0.5 block", errorClass)}>
          {problemText(field)}
        </span>
      )}
      {text}
    </>
  );
  const invalid = (field: keyof ReviewDraft) => (problems?.[field] ? { "aria-invalid": true, "data-invalid": true } : {});

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true);
    if (Object.values(reviewProblems(draft)).some(Boolean)) {
      const form = event.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>("[data-invalid]")?.focus());
      return;
    }
    try {
      await save.mutateAsync(draft);
    } catch {
      return; // shown under the button
    }
    toast.add(t("reviews.form.sent"), "success");
    onClose();
  };

  return (
    <Card>
      <CardContent className="pt-4 sm:pt-6">
        <form onSubmit={(event) => void submit(event)} noValidate className="space-y-6">
          <div>
            <h2 ref={review ? takeFocus : undefined} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
              {t(review ? "reviews.form.editTitle" : "reviews.form.newTitle")}
            </h2>
            {review && <p className="mt-1 text-sm text-muted">{t("reviews.form.editNote")}</p>}
            <ul className="mt-3 space-y-2 text-sm">
              {(t("reviews.page.points", { returnObjects: true }) as string[]).map((point) => (
                <li key={point} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Real radio buttons, so arrow keys and screen readers work as in any other choice */}
          <fieldset
            role="radiogroup"
            aria-required
            aria-labelledby={`${id}-stars`}
            aria-describedby={problems?.rating ? `${id}-stars-problem` : undefined}
          >
            <legend id={`${id}-stars`} className="text-sm font-medium">
              {t("reviews.form.rating")}
            </legend>
            <div className="-ml-2 flex">
              {RATINGS.map((n) => (
                <label key={n} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name={`${id}-rating`}
                    value={n}
                    checked={draft.rating === n}
                    onChange={() => set("rating", n)}
                    className="peer sr-only"
                    data-invalid={problems?.rating ? true : undefined}
                  />
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                    <Star
                      className={cn("h-7 w-7", n <= draft.rating ? "fill-current text-amber-600 dark:text-amber-400" : "text-muted")}
                      aria-hidden
                    />
                  </span>
                  <span className="sr-only">{t(`reviews.ratings.${n}`)}</span>
                </label>
              ))}
            </div>
            <p className="text-sm text-muted" aria-hidden>
              {draft.rating ? t(`reviews.ratings.${draft.rating}`) : t("reviews.form.ratingHint")}
            </p>
            {problems?.rating && (
              <p id={`${id}-stars-problem`} role="alert" className={errorClass}>
                {problemText("rating")}
              </p>
            )}
          </fieldset>

          <TextAreaField
            label={t("reviews.form.text")}
            value={draft.text}
            onChange={(value) => set("text", value)}
            rows={6}
            required
            hint={hint(
              "text",
              `${t("reviews.form.textHint")} ${t("reviews.form.counter", { n: num(tidyReviewText(draft.text).length), max: num(REVIEW_LIMITS.text) })}`
            )}
            {...invalid("text")}
          />
          <TextField
            label={t("reviews.form.name")}
            value={draft.displayName}
            onChange={(value) => set("displayName", value)}
            maxLength={REVIEW_LIMITS.name}
            required
            hint={hint("displayName", t("reviews.form.nameHint"))}
            {...invalid("displayName")}
          />
          <TextField
            label={t("reviews.form.detail")}
            value={draft.detail}
            onChange={(value) => set("detail", value)}
            maxLength={REVIEW_LIMITS.detail}
            hint={hint("detail", t("reviews.form.detailHint"))}
            {...invalid("detail")}
          />

          <div className="rounded-lg border border-border bg-secondary/40 p-4 text-sm">
            <h3 className="font-semibold">{t("reviews.form.publicTitle")}</h3>
            <div id={`${id}-public`} className="mt-1 space-y-2">
              <p>{t("reviews.form.publicText")}</p>
              <p>{t("reviews.form.privateText")}</p>
            </div>
            <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 font-medium">
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                checked={draft.consent}
                onChange={(event) => set("consent", event.target.checked)}
                required
                aria-describedby={`${id}-public${problems?.consent ? ` ${id}-consent-problem` : ""}`}
                {...invalid("consent")}
              />
              <span>{t("reviews.form.consent")}</span>
            </label>
            {problems?.consent && (
              <p id={`${id}-consent-problem`} role="alert" className={errorClass}>
                {problemText("consent")}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {save.isError && (
              <p role="alert" className={errorClass}>
                {isAxiosError(save.error) && save.error.response?.status === 429
                  ? t("reviews.form.tooMany")
                  : getErrorMessage(save.error, t("reviews.form.failed"))}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="gradient" className="h-11" disabled={save.isPending}>
                {save.isPending ? t("common.sending") : t(review ? "reviews.form.submitEdit" : "reviews.form.submit")}
              </Button>
              {review && (
                <Button type="button" variant="ghost" className="h-11" disabled={save.isPending} onClick={onClose}>
                  {t("common.cancel")}
                </Button>
              )}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
