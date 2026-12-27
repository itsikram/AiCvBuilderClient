import { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, CheckCircle2, EyeOff, MessageSquare } from "lucide-react";
import { Stars } from "@/components/reviews/CustomerReviews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import api, { getErrorMessage } from "@/lib/api";
import {
  ADMIN_REVIEWS_KEY,
  HIDDEN_REASONS,
  languageOf,
  PUBLIC_REVIEWS_KEY,
  REVIEW_LIMITS,
  type AdminReview,
  type HiddenReason,
  type ReviewStatus,
} from "@/lib/reviews";

interface ReviewsResponse {
  reviews: AdminReview[];
  total: number;
  /** All reviews waiting to be checked, whatever the filter */
  pending: number;
  page: number;
  pages: number;
}

const FILTERS = [
  { value: "pending", label: "Waiting", empty: "Nothing is waiting. New and changed reviews appear here." },
  { value: "published", label: "Published", empty: "No published reviews yet." },
  { value: "hidden", label: "Hidden", empty: "No hidden reviews." },
  { value: "all", label: "All", empty: "No reviews yet." },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

const STATUS: Record<ReviewStatus, { label: string; variant: "outline" | "success" | "secondary" }> = {
  pending: { label: "Waiting", variant: "outline" },
  published: { label: "Published", variant: "success" },
  hidden: { label: "Hidden", variant: "secondary" },
};

const REASONS: Record<HiddenReason, { label: string; help: string }> = {
  spam: { label: "Spam", help: "Advertising, links or text that has nothing to do with this site." },
  abusive: { label: "Abusive", help: "Insults, threats or hateful words." },
  private_info: { label: "Private information", help: "Someone's phone number, address, email or similar." },
  not_genuine: { label: "Not genuine", help: "Not a real customer's own experience, for example a joke or a paid review." },
};

interface Decision {
  status?: ReviewStatus;
  hiddenReason?: HiddenReason;
  reply?: string;
}

const dateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" });

/** Reviews customers wrote: publish them, hide the few that break a rule, and answer them in public. */
export default function AdminReviewsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("pending");
  const [page, setPage] = useState(1);
  const [hiding, setHiding] = useState<AdminReview | null>(null);
  const [reason, setReason] = useState<HiddenReason | "">("");
  const [replying, setReplying] = useState<AdminReview | null>(null);
  const [reply, setReply] = useState("");

  const { data, isError, error, isFetching } = useQuery({
    queryKey: [...ADMIN_REVIEWS_KEY, filter, page],
    queryFn: async () => (await api.get("/admin/reviews", { params: { status: filter, page } })).data.data as ReviewsResponse,
    placeholderData: keepPreviousData,
  });

  // Deciding on the last review of the last page leaves that page empty: go to the one before
  if (data && page > data.pages) setPage(data.pages);

  const decide = useMutation({
    // seenAt: the server refuses when the customer has changed the text since this page loaded it
    mutationFn: async ({ review, decision }: { review: AdminReview; decision: Decision; done: string }) =>
      api.patch(`/admin/reviews/${review._id}`, { ...decision, seenAt: review.updatedAt }),
    onSuccess: (_data, { done }) => {
      toast.add(done, "success");
      setHiding(null);
      setReplying(null);
    },
    onError: (err) => toast.add(getErrorMessage(err, "Couldn't save the review"), "error"),
    // Also after an error: the customer may have deleted it, or another admin may have checked it first
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_REVIEWS_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_REVIEWS_KEY });
    },
  });

  const openHide = (review: AdminReview) => {
    setReason(review.hiddenReason ?? "");
    setHiding(review);
  };
  const openReply = (review: AdminReview) => {
    setReply(review.reply ?? "");
    setReplying(review);
  };

  const reviews = data?.reviews ?? [];
  const current = FILTERS.find((option) => option.value === filter)!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reviews</h1>
        <p className="text-muted">
          What customers wrote about the site. Each one is checked here before it is public, and again whenever the customer changes it.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-2 pt-4 text-sm sm:pt-6">
          <h2 className="text-base font-semibold">Publish critical reviews too</h2>
          <p>
            A review can't be hidden for being critical or for giving few stars. The only reasons are spam, abuse, private information, or that it
            isn't a real customer's experience. The site tells visitors that critical reviews are shown, so this has to stay true.
          </p>
          <p>
            If a customer is unhappy, publish the review and add a reply: say what you fixed, or how they can get help. Everyone sees the reply under
            the review. You can't change a customer's words, and never offer anything in return for a review.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter reviews">
        {FILTERS.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={filter === option.value ? "default" : "outline"}
            aria-pressed={filter === option.value}
            onClick={() => {
              setFilter(option.value);
              setPage(1);
            }}
          >
            {option.label}
            {option.value === "pending" && data?.pending ? ` (${data.pending})` : ""}
          </Button>
        ))}
      </div>

      {!data ? (
        isError ? (
          <p role="alert" className="py-10 text-center">
            {getErrorMessage(error, "Couldn't load the reviews. Please reload the page.")}
          </p>
        ) : (
          <Skeleton className="h-40 w-full" />
        )
      ) : !reviews.length ? (
        <p className="py-10 text-center text-muted">{current.empty}</p>
      ) : (
        <ul className={isFetching ? "space-y-3 opacity-70 transition-opacity" : "space-y-3"}>
          {reviews.map((review) => (
            <li key={review._id}>
              <Card>
                <CardContent className="space-y-3 pt-4 sm:pt-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <Stars rating={review.rating} label={`${review.rating} out of 5 stars`} />
                      <p className="break-words">
                        <span className="font-semibold">{review.displayName}</span>
                        {review.detail && <span className="text-muted"> · {review.detail}</span>}
                      </p>
                      <p className="break-all text-sm text-muted">
                        Account:{" "}
                        <Link to={`/admin/activity?userId=${encodeURIComponent(review.user._id)}`} className="text-primary hover:underline dark:text-blue-400">
                          {review.user.name}
                        </Link>{" "}
                        ({review.user.email})
                      </p>
                      <p className="text-sm text-muted">
                        {review.publishedAt && review.status === "published"
                          ? `Published ${dateTime(review.publishedAt)}`
                          : `First written ${dateTime(review.createdAt)}, last change ${dateTime(review.updatedAt)}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {review.verifiedBuyer && (
                        <Badge variant="success" className="gap-1">
                          <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                          Verified buyer
                        </Badge>
                      )}
                      <Badge variant={STATUS[review.status].variant}>{STATUS[review.status].label}</Badge>
                    </div>
                  </div>

                  <p lang={review.language} className="whitespace-pre-wrap break-words rounded-lg bg-secondary/50 p-3 text-sm">
                    {review.text}
                  </p>
                  {review.status === "hidden" && review.hiddenReason && (
                    <p className="text-sm">
                      <span className="font-medium">Hidden because:</span> {REASONS[review.hiddenReason].label}
                    </p>
                  )}
                  {review.reply && (
                    <div className="border-l-2 pl-3 text-sm">
                      <p className="font-medium">Your public reply</p>
                      <p lang={languageOf(review.reply)} className="whitespace-pre-wrap break-words">
                        {review.reply}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {review.status !== "published" && (
                      <Button
                        variant="gradient"
                        size="sm"
                        disabled={decide.isPending}
                        onClick={() => decide.mutate({ review, decision: { status: "published" }, done: "Published" })}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        Publish
                      </Button>
                    )}
                    {review.status !== "hidden" && (
                      <Button variant="outline" size="sm" disabled={decide.isPending} onClick={() => openReply(review)}>
                        <MessageSquare className="h-4 w-4" aria-hidden />
                        {review.reply ? "Edit reply" : "Reply"}
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" disabled={decide.isPending} onClick={() => openHide(review)}>
                      <EyeOff className="h-4 w-4" aria-hidden />
                      {review.status === "hidden" ? "Change reason" : "Hide"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {data.page} of {data.pages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      <Dialog
        open={Boolean(hiding)}
        onOpenChange={(open) => !open && setHiding(null)}
        busy={decide.isPending}
        title={`Hide the review by ${hiding?.displayName ?? ""}?`}
        description="Choose the rule it breaks. The writer sees this reason on their own review page. If none of these fits, publish it and reply instead."
        footer={
          <>
            <Button variant="outline" disabled={decide.isPending} onClick={() => setHiding(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={!reason || decide.isPending}
              onClick={() =>
                hiding && reason && decide.mutate({ review: hiding, decision: { status: "hidden", hiddenReason: reason }, done: "Hidden" })
              }
            >
              Hide review
            </Button>
          </>
        }
      >
        <fieldset className="space-y-1">
          <legend className="sr-only">Reason</legend>
          {HIDDEN_REASONS.map((value) => (
            <label key={value} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-secondary">
              <input
                type="radio"
                name="hidden-reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
              />
              <span>
                <span className="block font-medium">{REASONS[value].label}</span>
                <span className="block text-sm text-muted">{REASONS[value].help}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </Dialog>

      <Dialog
        open={Boolean(replying)}
        onOpenChange={(open) => !open && setReplying(null)}
        busy={decide.isPending}
        title={`Reply to ${replying?.displayName ?? ""}`}
        description="Everyone sees the reply under the review. Don't write the customer's email, phone number, payment or other private details in it."
        footer={
          <>
            {replying?.reply && (
              <Button
                variant="ghost"
                className="mr-auto"
                disabled={decide.isPending}
                onClick={() => decide.mutate({ review: replying, decision: { reply: "" }, done: "Reply removed" })}
              >
                Remove reply
              </Button>
            )}
            <Button variant="outline" disabled={decide.isPending} onClick={() => setReplying(null)}>
              Cancel
            </Button>
            <Button
              disabled={!reply.trim() || decide.isPending}
              onClick={() =>
                replying &&
                decide.mutate({
                  review: replying,
                  decision: { reply },
                  done: replying.status === "published" ? "Reply saved" : "Reply saved. It shows once you publish the review.",
                })
              }
            >
              Save reply
            </Button>
          </>
        }
      >
        <p lang={replying?.language} className="whitespace-pre-wrap break-words rounded-lg bg-secondary/50 p-3 text-sm">
          {replying?.text}
        </p>
        <div className="mt-4 space-y-1.5">
          <Label htmlFor="review-reply">Public reply (up to {REVIEW_LIMITS.text.toLocaleString("en")} characters)</Label>
          <textarea
            id="review-reply"
            rows={5}
            maxLength={REVIEW_LIMITS.text}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
          />
        </div>
      </Dialog>
    </div>
  );
}
