import { BadgeCheck, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { languageOf, usePublicReviews, type PublicReview } from "@/lib/reviews";
import { localNumber } from "@/lib/trial";
import { useHydrated } from "@/lib/useHydrated";
import { useLang } from "@/lib/useLang";
import { cn } from "@/lib/utils";

/** A rating as five stars, filled up to the rating; `label` says it in words. */
export function Stars({ rating, label, className }: { rating: number; label: string; className?: string }) {
  return (
    <span role="img" aria-label={label} className={cn("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("h-4 w-4", n <= rating ? "fill-current text-amber-600 dark:text-amber-400" : "text-muted")} aria-hidden />
      ))}
    </span>
  );
}

function ReviewItem({ review }: { review: PublicReview }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const date = new Date(review.createdAt).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium" });
  return (
    <li className="min-w-0 rounded-2xl border border-border bg-background p-5 sm:p-6">
      <figure>
        <Stars rating={review.rating} label={t("reviews.stars", { n: localNumber(review.rating, lang) })} />
        <blockquote lang={review.language} className="mt-3 whitespace-pre-line break-words">
          {review.text}
        </blockquote>
        <figcaption className="mt-4 text-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span lang={languageOf(review.displayName)} className="min-w-0 break-words font-semibold">
              {review.displayName}
            </span>
            {review.verifiedBuyer && (
              <Badge variant="success" className="gap-1">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                {t("reviews.verified")}
              </Badge>
            )}
          </div>
          <p className="mt-0.5 break-words text-muted">
            {review.detail && (
              <>
                <span lang={languageOf(review.detail)}>{review.detail}</span> ·{" "}
              </>
            )}
            <time dateTime={review.createdAt}>{date}</time>
          </p>
        </figcaption>
      </figure>
      {review.reply && (
        <div className="mt-4 rounded-lg bg-secondary/60 p-3 text-sm">
          <p className="font-medium">{t("reviews.reply")}</p>
          <p lang={languageOf(review.reply)} className="mt-1 whitespace-pre-line break-words">
            {review.reply}
          </p>
        </div>
      )}
    </li>
  );
}

/**
 * What customers wrote, newest first, whatever their rating. Asked for in the browser only and shown
 * only once there is a published review: until then, or if the request fails, the page has no sign of
 * it. As it appears after load, place it below the first screen. There is deliberately no review or
 * rating JSON-LD: Google doesn't show stars for reviews a site publishes about itself.
 */
export function CustomerReviews({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } = usePublicReviews(useHydrated());

  if (!data) return null;
  const latest = data.pages[data.pages.length - 1];
  // A review published between two pages moves the rest along, which would show one of them twice
  const reviews = data.pages
    .flatMap((page) => page.reviews)
    .filter((review, index, all) => all.findIndex((other) => other._id === review._id) === index);
  if (!reviews.length) return null;

  const num = (value: number) => localNumber(value, lang);
  return (
    <section className={cn("border-t border-border py-16 md:py-20", className)} aria-labelledby="reviews-heading">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="reviews-heading" className="text-balance text-3xl font-bold tracking-tight md:text-4xl">
            {t("reviews.title")}
          </h2>
          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-lg">
            {latest.average != null && (
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Star className="h-5 w-5 fill-current text-amber-600 dark:text-amber-400" aria-hidden />
                {t("reviews.average", { average: num(latest.average) })}
              </span>
            )}
            <span className="text-muted">{t("reviews.total", { count: latest.total, n: num(latest.total) })}</span>
          </p>
          <p className="mt-3 text-pretty text-sm text-muted">{t("reviews.how")}</p>
        </div>

        <ul className={cn("mt-10 grid items-start gap-5", reviews.length === 1 ? "mx-auto max-w-2xl" : "md:grid-cols-2")}>
          {reviews.map((review) => (
            <ReviewItem key={review._id} review={review} />
          ))}
        </ul>

        {reviews.some((review) => review.verifiedBuyer) && (
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-center text-sm text-muted">{t("reviews.verifiedHelp")}</p>
        )}

        {(hasNextPage || data.pages.length > 1) && (
          <div className="mt-6 text-center">
            <p className="text-sm text-muted" role="status">
              {isFetchNextPageError ? t("reviews.moreFailed") : t("reviews.showing", { shown: num(reviews.length), total: num(latest.total) })}
            </p>
            {hasNextPage && (
              <Button variant="outline" size="lg" className="mt-3" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                {isFetchingNextPage ? t("common.loading") : t("reviews.more")}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
