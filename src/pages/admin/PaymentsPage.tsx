import { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { PaymentMethodSettings } from "@/components/admin/PaymentMethodSettings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SkeletonTable } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import api, { getErrorMessage } from "@/lib/api";
import { PAYMENT_METHODS_KEY, PROVIDER_NAMES, WALLETS, type MethodSettings, type PaymentProvider, type PaymentStatus } from "@/lib/payments";
import { cn, formatCurrency } from "@/lib/utils";

type View = "review" | "completed" | "failed" | "unfinished" | "all";

interface AdminPayment {
  _id: string;
  /** Null once the customer's account is deleted */
  userId: { _id: string; name: string; email: string } | null;
  item: string;
  amount: number;
  discountAmount: number;
  couponCode?: string | null;
  provider: PaymentProvider;
  status: PaymentStatus;
  transactionId: string;
  senderNumber?: string | null;
  createdAt: string;
  providerData?: { reviewNotes?: string; declineReason?: string; reviewedAt?: string; reviewedByEmail?: string; sentTo?: string };
}

interface PaymentsResponse {
  payments: AdminPayment[];
  total: number;
  page: number;
  pages: number;
  counts: Record<View, number>;
  received: { amount: number; count: number; byProvider: Array<{ provider: PaymentProvider; amount: number; count: number }> };
  awaitingReview: number;
}

const VIEWS: Array<{ value: View; label: string; empty: string }> = [
  { value: "review", label: "To review", empty: "Nothing to review. New payments appear here and you get an email about each one." },
  { value: "completed", label: "Approved", empty: "No approved payments here yet." },
  { value: "failed", label: "Declined", empty: "No declined payments." },
  { value: "unfinished", label: "Not paid", empty: "No abandoned checkouts." },
  { value: "all", label: "All", empty: "No payments here yet." },
];

const PERIODS = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "month", label: "This month" },
] as const;
type Period = (typeof PERIODS)[number]["value"];

/** The first day of a period as YYYY-MM-DD in Bangladesh time. */
const periodStart = (period: Period): string | undefined => {
  if (period === "all") return undefined;
  const day = (offset: number) => new Date(Date.now() + 6 * 3_600_000 - offset * 86_400_000).toISOString().slice(0, 10);
  if (period === "today") return day(0);
  if (period === "month") return `${day(0).slice(0, 8)}01`;
  return day(Number(period) - 1);
};

const dateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" });

const selectClass =
  "h-10 rounded-lg border border-border bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm";

/** Every customer's payments by any method: review the new ones, look up the rest, set the numbers people pay to. */
export default function AdminPaymentsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [view, setView] = useState<View>("review");
  const [provider, setProvider] = useState("");
  const [period, setPeriod] = useState<Period>("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showSettings, setShowSettings] = useState<boolean | null>(null);
  const [reviewing, setReviewing] = useState<{ payment: AdminPayment; approve: boolean } | null>(null);
  const [note, setNote] = useState("");

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: ["admin-payments", view, provider, period, search, page],
    queryFn: async () => {
      const params = { view, page, provider: provider || undefined, search: search || undefined, from: periodStart(period) };
      return (await api.get("/admin/payments", { params })).data.data as PaymentsResponse;
    },
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
  const methods = useQuery({
    queryKey: PAYMENT_METHODS_KEY,
    queryFn: async () => (await api.get("/admin/payment-methods")).data.data as MethodSettings[],
  });
  const activeMethods = methods.data?.filter((method) => method.enabled) ?? [];
  // Open by itself until there is a number to pay to
  const settingsOpen = showSettings ?? (methods.isSuccess && !activeMethods.length);

  const review = useMutation({
    mutationFn: async ({ payment, approve }: { payment: AdminPayment; approve: boolean }) =>
      api.patch(`/admin/payments/${payment._id}`, { status: approve ? "completed" : "failed", note: note.trim() }),
    onSuccess: (_data, { payment, approve }) => {
      toast.add(approve ? `Approved ${formatCurrency(payment.amount)} from ${payment.userId?.name ?? "a deleted user"}` : "Declined; the customer has been emailed", "success");
      setReviewing(null);
    },
    onError: (err) => toast.add(getErrorMessage(err, "Couldn't save the review"), "error"),
    // Also after an error: another admin may have reviewed it first
    onSettled: () => {
      for (const key of ["admin-payments", "admin-orders", "admin-dashboard"]) queryClient.invalidateQueries({ queryKey: [key] });
    },
  });

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };
  const openReview = (payment: AdminPayment, approve: boolean) => {
    setNote("");
    setReviewing({ payment, approve });
  };
  const filtered = Boolean(provider || search || period !== "all");
  const current = VIEWS.find((option) => option.value === view)!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-muted">Every customer's bKash, Nagad and Rocket payments. Check each one in your wallet app, then approve it.</p>
        </div>
        <Button variant="outline" onClick={() => setShowSettings(!settingsOpen)} aria-expanded={settingsOpen} aria-controls="payment-numbers">
          Payment numbers
          <ChevronDown className={cn("h-4 w-4 transition-transform", settingsOpen && "rotate-180")} aria-hidden />
        </Button>
      </div>

      {settingsOpen && methods.data && (
        <div id="payment-numbers">
          <PaymentMethodSettings methods={methods.data} />
        </div>
      )}

      <Card>
        <CardContent className="grid gap-5 pt-6 sm:grid-cols-[auto_1fr] sm:gap-10">
          <div>
            <p className="text-sm text-muted">Received{filtered ? " (filtered)" : ""}</p>
            <p className="text-3xl font-bold tabular-nums">{data ? formatCurrency(data.received.amount) : "…"}</p>
            <p className="text-sm text-muted">
              {data ? `from ${data.received.count} approved payment${data.received.count === 1 ? "" : "s"}` : "Loading"}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 self-center sm:grid-cols-3">
            {(["bkash", "nagad", "rocket", "sslcommerz"] as const)
              .map((key) => ({ key, row: data?.received.byProvider.find((item) => item.provider === key) }))
              .filter(({ key, row }) => key !== "sslcommerz" || row)
              .map(({ key, row }) => (
                <div key={key}>
                  <dt className="flex items-center gap-2 text-sm text-muted">
                    <MethodDot provider={key} />
                    {PROVIDER_NAMES[key]}
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    {data ? formatCurrency(row?.amount ?? 0) : "…"}
                    {data && <span className="font-normal text-muted"> ({row?.count ?? 0})</span>}
                  </dd>
                </div>
              ))}
          </dl>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show payments">
          {VIEWS.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={view === option.value ? "default" : "outline"}
              aria-pressed={view === option.value}
              onClick={() => change(setView)(option.value)}
            >
              {option.label}
              <span className="tabular-nums opacity-75">{data?.counts[option.value] ?? "…"}</span>
            </Button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <form
            role="search"
            className="flex flex-1 gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              change(setSearch)(searchDraft.trim());
            }}
          >
            <Input
              type="search"
              value={searchDraft}
              onChange={(event) => {
                setSearchDraft(event.target.value);
                if (!event.target.value) change(setSearch)("");
              }}
              placeholder="Name, email, mobile number or transaction ID"
              aria-label="Search payments"
            />
            <Button type="submit" variant="outline" aria-label="Search">
              <Search className="h-4 w-4" aria-hidden />
            </Button>
          </form>
          <div className="flex gap-2">
            <select className={cn(selectClass, "min-w-0 flex-1")} value={provider} onChange={(event) => change(setProvider)(event.target.value)} aria-label="Payment method">
              <option value="">All methods</option>
              {Object.entries(PROVIDER_NAMES).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
            <select className={cn(selectClass, "min-w-0 flex-1")} value={period} onChange={(event) => change(setPeriod)(event.target.value as Period)} aria-label="Period">
              {PERIODS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <Card className={cn(isFetching && !isLoading && "opacity-80")}>
        <CardContent className="p-0 sm:p-0">
          {isLoading ? (
            <div className="p-6">
              <SkeletonTable rows={6} cols={5} />
            </div>
          ) : isError ? (
            <p className="px-6 py-10 text-center text-muted">{getErrorMessage(error, "Couldn't load payments.")}</p>
          ) : !data?.payments.length ? (
            <p className="px-6 py-10 text-center text-muted">{filtered ? "No payments match these filters." : current.empty}</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.payments.map((payment) => (
                <PaymentRow key={payment._id} payment={payment} onReview={openReview} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {data.page} of {data.pages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}

      <Dialog
        open={Boolean(reviewing)}
        onOpenChange={(open) => !open && setReviewing(null)}
        busy={review.isPending}
        title={reviewing?.approve ? "Approve this payment?" : "Decline this payment?"}
        description={
          reviewing?.approve
            ? `This confirms "${reviewing.payment.item}" for the customer and can't be undone here.`
            : "The customer is emailed that the payment couldn't be confirmed. You can still approve it later."
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setReviewing(null)} disabled={review.isPending}>
              Cancel
            </Button>
            <Button variant={reviewing?.approve ? "default" : "destructive"} disabled={review.isPending} onClick={() => reviewing && review.mutate(reviewing)}>
              {review.isPending ? "Saving" : reviewing?.approve ? "Approve payment" : "Decline payment"}
            </Button>
          </>
        }
      >
        {reviewing && (
          <div className="space-y-4">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-muted">Customer</dt>
              <dd>{reviewing.payment.userId?.name ?? "Deleted user"}</dd>
              <dt className="text-muted">Amount</dt>
              <dd className="font-semibold">{formatCurrency(reviewing.payment.amount)}</dd>
              <dt className="text-muted">Paid from</dt>
              <dd>
                {PROVIDER_NAMES[reviewing.payment.provider]} {reviewing.payment.senderNumber ?? "(number not recorded)"}
              </dd>
              <dt className="text-muted">Transaction ID</dt>
              <dd className="break-all font-mono">{reviewing.payment.transactionId}</dd>
            </dl>
            <div className="space-y-1.5">
              <label htmlFor="review-note" className="text-sm font-medium">
                {reviewing.approve ? "Note for admins (optional)" : "Reason, shown to the customer (optional)"}
              </label>
              <textarea
                id="review-note"
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={reviewing.approve ? "" : "For example: we received ৳99, but this pass costs ৳499."}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
              />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function MethodDot({ provider }: { provider: PaymentProvider }) {
  return (
    <span
      className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-500"
      style={provider === "sslcommerz" ? undefined : { backgroundColor: WALLETS[provider].color }}
      aria-hidden
    />
  );
}

/** Pending rows need a decision unless nothing was ever paid (an abandoned gateway page or the old Nagad button). */
const needsReview = (payment: AdminPayment) =>
  payment.status === "pending" && payment.provider !== "sslcommerz" && !payment.transactionId.startsWith("NG-");

function StatusBadge({ payment }: { payment: AdminPayment }) {
  if (needsReview(payment)) {
    return <Badge className="border-transparent bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100">To review</Badge>;
  }
  if (payment.status === "completed") return <Badge variant="success">Approved</Badge>;
  if (payment.status === "failed") return <Badge className="border-transparent bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">Declined</Badge>;
  return <Badge variant="secondary">{payment.status === "refunded" ? "Refunded" : "Not paid"}</Badge>;
}

function PaymentRow({ payment, onReview }: { payment: AdminPayment; onReview: (payment: AdminPayment, approve: boolean) => void }) {
  const review = payment.providerData;
  const note = payment.status === "failed" ? review?.declineReason || review?.reviewNotes : review?.reviewNotes;
  return (
    <li className="grid gap-3 px-4 py-4 sm:grid-cols-2 sm:gap-x-6 sm:px-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_13rem] xl:items-center">
      <div className="min-w-0">
        {payment.userId ? (
          <>
            <Link to={`/admin/activity?userId=${payment.userId._id}`} className="block truncate font-medium hover:text-primary hover:underline">
              {payment.userId.name}
            </Link>
            <p className="truncate text-sm text-muted">{payment.userId.email}</p>
          </>
        ) : (
          <p className="text-muted">Deleted user</p>
        )}
        <p className="mt-0.5 text-xs text-muted">{dateTime(payment.createdAt)}</p>
      </div>

      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <MethodDot provider={payment.provider} />
          <span className="font-medium">{PROVIDER_NAMES[payment.provider]}</span>
          {payment.senderNumber && <span className="tabular-nums">from {payment.senderNumber}</span>}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm">
          <span className="min-w-0 break-all font-mono">{payment.transactionId}</span>
          <CopyButton value={payment.transactionId} label="Copy transaction ID" className="p-1" />
        </p>
      </div>

      <div className="min-w-0">
        <p className="text-lg font-semibold tabular-nums">{formatCurrency(payment.amount)}</p>
        <p className="text-sm text-muted">{payment.item}</p>
        {payment.couponCode && payment.discountAmount > 0 && (
          <p className="text-xs text-muted">
            {payment.couponCode}: {formatCurrency(payment.discountAmount)} off
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 xl:justify-end">
        {needsReview(payment) ? (
          <>
            <Button size="sm" className="h-9" onClick={() => onReview(payment, true)}>
              <Check className="h-4 w-4" aria-hidden />
              Approve
            </Button>
            <Button size="sm" variant="outline" className="h-9" onClick={() => onReview(payment, false)}>
              <X className="h-4 w-4" aria-hidden />
              Decline
            </Button>
          </>
        ) : (
          <>
            <StatusBadge payment={payment} />
            {payment.status === "failed" && payment.provider !== "sslcommerz" && (
              <Button size="sm" variant="ghost" onClick={() => onReview(payment, true)}>
                Approve
              </Button>
            )}
          </>
        )}
      </div>

      {(note || review?.reviewedAt) && (
        <p className="text-xs text-muted sm:col-span-2 xl:col-span-4">
          {review?.reviewedAt && `Reviewed ${dateTime(review.reviewedAt)}${review.reviewedByEmail ? ` by ${review.reviewedByEmail}` : ""}`}
          {note && `${review?.reviewedAt ? ": " : ""}${note}`}
        </p>
      )}
    </li>
  );
}
