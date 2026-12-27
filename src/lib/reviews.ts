import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Lang } from "@/lib/i18nRouting";
import { useAuthStore } from "@/store/authStore";

// Customer reviews. The server decides everything (services/reviewRules.ts there): one review per
// account, only from accounts that made a CV, checked by an admin before it is public. The checks
// below repeat its rules so the form can explain a problem in the user's own language.

export type ReviewStatus = "pending" | "published" | "hidden";

/** The only reasons a review can be hidden for. "It is critical" is deliberately not one of them. */
export const HIDDEN_REASONS = ["spam", "abusive", "private_info", "not_genuine"] as const;
export type HiddenReason = (typeof HIDDEN_REASONS)[number];

interface ReviewBase {
  _id: string;
  /** 1 to 5 stars */
  rating: number;
  text: string;
  /** The name the customer chose to show */
  displayName: string;
  /** Who they are, in their own words ("Accountant, Dhaka"), or "" */
  detail: string;
  language: Lang;
}

/** A published review, from GET /reviews. */
export interface PublicReview extends ReviewBase {
  /** The site's public answer */
  reply?: string;
  /** Their account has an approved payment */
  verifiedBuyer: boolean;
  /** When it was published */
  createdAt: string;
}

interface PublicReviewsPage {
  reviews: PublicReview[];
  total: number;
  /** Null while there are too few reviews for an average to mean anything */
  average: number | null;
}

/** The signed-in user's own review. */
export interface MyReview extends ReviewBase {
  status: ReviewStatus;
  hiddenReason?: HiddenReason | null;
  reply?: string;
  updatedAt: string;
}

/** GET /reviews/mine */
interface MyReviewInfo {
  review: MyReview | null;
  eligibility: "ok" | "admin" | "no_cv";
}

/** One row of Admin -> Reviews, from GET /admin/reviews. */
export interface AdminReview extends ReviewBase {
  status: ReviewStatus;
  hiddenReason: HiddenReason | null;
  reply: string | null;
  verifiedBuyer: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: { _id: string; name: string; email: string };
}

export const PUBLIC_REVIEWS_KEY = ["public-reviews"] as const;
/** Also the first part of the key behind the waiting badge in the admin menu, so both refresh together */
export const ADMIN_REVIEWS_KEY = ["admin-reviews"] as const;
/** By user, so the next person to sign in on a shared computer never sees the last one's review */
const myReviewKey = (userId?: string) => ["my-review", userId] as const;

const PAGE_SIZE = 6;

/** Published reviews, newest first, a few at a time. */
export const usePublicReviews = (enabled: boolean) =>
  useInfiniteQuery({
    queryKey: PUBLIC_REVIEWS_KEY,
    queryFn: async ({ pageParam }) =>
      (await api.get("/reviews", { params: { page: pageParam, limit: PAGE_SIZE } })).data.data as PublicReviewsPage,
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.reviews.length && pages.length * PAGE_SIZE < last.total ? pages.length + 1 : undefined),
    enabled,
    staleTime: 10 * 60_000,
    refetchOnWindowFocus: false,
  });

/** The signed-in user's review and whether they can write one. */
export const useMyReview = (enabled = true) => {
  const authed = useAuthStore((state) => state.isAuthenticated);
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: myReviewKey(userId),
    queryFn: async () => (await api.get("/reviews/mine")).data.data as MyReviewInfo,
    enabled: enabled && authed,
  });
};

/** Sends a new or changed review. Either way it waits to be checked before it is public. */
export const useSaveReview = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: async (draft: ReviewDraft) =>
      (await api.put("/reviews/mine", { ...draft, language: languageOf(draft.text) })).data.data as MyReview,
    onSuccess: (review) => {
      queryClient.setQueryData<MyReviewInfo>(myReviewKey(userId), { review, eligibility: "ok" });
      queryClient.invalidateQueries({ queryKey: PUBLIC_REVIEWS_KEY });
    },
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: async () => api.delete("/reviews/mine"),
    onSuccess: () => {
      queryClient.setQueryData<MyReviewInfo>(myReviewKey(userId), (info) => info && { ...info, review: null });
      queryClient.invalidateQueries({ queryKey: PUBLIC_REVIEWS_KEY });
    },
    // It may already have been deleted in another tab
    onError: () => queryClient.invalidateQueries({ queryKey: myReviewKey(userId) }),
  });
};

/** What the form holds. Consent is asked for every time, so it is never filled in from a saved review. */
export interface ReviewDraft {
  rating: number;
  text: string;
  displayName: string;
  detail: string;
  consent: boolean;
}

export const REVIEW_LIMITS = { textMin: 15, text: 1000, name: 60, detail: 80 } as const;

/** Names of the messages under reviews.problems in the locale files */
export type ReviewProblem = "rating" | "textShort" | "textLong" | "contactDetails" | "link" | "name" | "consent";

const LINK = /https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|info|xyz|online|shop|site|link|ly|me)\b/i;
const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
/** A Bangladeshi mobile number, also with spaces, dashes or Bangla digits */
const PHONE = /(?:\+?88|৮৮)?[\s-]?[0০][\s-]?[1১][\s-]?[3-9৩-৯](?:[\s.-]?[0-9০-৯]){8}/;

const privateProblem = (value: string): ReviewProblem | undefined =>
  EMAIL.test(value) || PHONE.test(value) ? "contactDetails" : LINK.test(value) ? "link" : undefined;

/** The review text as the server measures it: without outer spaces and extra empty lines. */
export const tidyReviewText = (text: string) => text.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

/** What has to be fixed before the review can be sent, by field. */
export const reviewProblems = (draft: ReviewDraft): Record<keyof ReviewDraft, ReviewProblem | undefined> => {
  const text = tidyReviewText(draft.text);
  return {
    rating: draft.rating >= 1 ? undefined : "rating",
    text: text.length < REVIEW_LIMITS.textMin ? "textShort" : text.length > REVIEW_LIMITS.text ? "textLong" : privateProblem(text),
    displayName: draft.displayName.trim().length < 2 ? "name" : privateProblem(draft.displayName),
    detail: privateProblem(draft.detail),
    consent: draft.consent ? undefined : "consent",
  };
};

/** The language a text is written in, by its letters: people write Bangla reviews on the English site too. */
export const languageOf = (text: string): Lang => {
  const bangla = text.match(/[\u0980-\u09FF]/g)?.length ?? 0;
  const latin = text.match(/[a-z]/gi)?.length ?? 0;
  return bangla > latin ? "bn" : "en";
};
