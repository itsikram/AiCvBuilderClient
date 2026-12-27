import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import api, { getErrorMessage } from "@/lib/api";
import { PAYMENT_METHODS_KEY, WALLETS, type AccountType, type ManualMethod, type MethodSettings } from "@/lib/payments";

/** With what the checkout tells customers to choose in their app */
const ACCOUNT_LABELS: Record<AccountType, string> = {
  personal: "Personal: Send Money",
  merchant: "Merchant: Payment",
  agent: "Agent: Cash Out",
};

/**
 * The bKash, Nagad and Rocket numbers customers pay to. Always on the page, also for a wallet
 * without a number yet and when the numbers can't be loaded.
 */
export function PaymentMethodSettings() {
  const [editing, setEditing] = useState<ManualMethod | null>(null);
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: PAYMENT_METHODS_KEY,
    queryFn: async () => (await api.get("/admin/payment-methods")).data.data as MethodSettings[],
  });
  const current = data?.find((method) => method.method === editing);

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Your payment numbers</CardTitle>
        <CardDescription>Customers send money to these at checkout. A wallet without a number isn't offered.</CardDescription>
      </CardHeader>
      <CardContent>
        {data ? (
          <ul className="grid gap-3 md:grid-cols-3">
            {data.map((method) => (
              <WalletNumber key={method.method} saved={method} onEdit={() => setEditing(method.method)} />
            ))}
          </ul>
        ) : error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3">
            <p className="text-sm">Your payment numbers couldn't be loaded. {getErrorMessage(error, "Check your connection.")}</p>
            <Button variant="outline" size="sm" className="h-9" disabled={isFetching} onClick={() => refetch()}>
              {isFetching ? "Loading" : "Try again"}
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {Object.keys(WALLETS).map((method) => (
              <Skeleton key={method} className="h-36 w-full" />
            ))}
          </div>
        )}
      </CardContent>
      {current && <NumberDialog saved={current} onClose={() => setEditing(null)} />}
    </Card>
  );
}

function WalletNumber({ saved, onEdit }: { saved: MethodSettings; onEdit: () => void }) {
  return (
    <li className="flex flex-col items-start rounded-lg border border-border p-4">
      <div className="flex w-full items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-medium">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: WALLETS[saved.method].color }} aria-hidden />
          {saved.name}
        </span>
        <Badge variant={saved.enabled ? "success" : "secondary"}>{saved.enabled ? "At checkout" : saved.number ? "Off" : "Not set up"}</Badge>
      </div>
      <p className={saved.number ? "mt-2 text-lg font-semibold tabular-nums" : "mt-2 text-lg text-muted"}>{saved.number || "No number yet"}</p>
      {saved.number && (
        <p className="text-sm">{saved.accountName ? `Name shown: ${saved.accountName}` : <span className="text-amber-700 dark:text-amber-400">No account name yet: customers can't check who they're paying</span>}</p>
      )}
      <p className="mb-3 text-sm text-muted">{saved.number ? ACCOUNT_LABELS[saved.accountType] : `Customers can't pay with ${saved.name}`}</p>
      <Button
        size="sm"
        className="mt-auto h-9"
        variant={saved.number ? "outline" : "default"}
        onClick={onEdit}
        aria-label={saved.number ? `Change ${saved.name} number` : undefined}
      >
        {saved.number ? "Change" : `Add ${saved.name} number`}
      </Button>
    </li>
  );
}

function NumberDialog({ saved, onClose }: { saved: MethodSettings; onClose: () => void }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  // A first number is meant to be used, so the wallet starts switched on
  const [draft, setDraft] = useState({ ...saved, enabled: saved.number ? saved.enabled : true });
  const id = `method-${saved.method}`;

  const save = useMutation({
    mutationFn: async () => {
      const { number, accountType, accountName, instructions, enabled } = draft;
      return (await api.put(`/admin/payment-methods/${saved.method}`, { number, accountType, accountName, instructions, enabled })).data.data as MethodSettings[];
    },
    onSuccess: (data) => {
      queryClient.setQueryData(PAYMENT_METHODS_KEY, data);
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      queryClient.invalidateQueries({ queryKey: ["public-config"] });
      toast.add(`${saved.name} ${draft.enabled ? "saved; customers can pay with it now" : "saved; it is off at checkout"}`, "success");
      onClose();
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      busy={save.isPending}
      size="sm"
      title={saved.number ? `Change your ${saved.name} number` : `Add your ${saved.name} number`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" form={id} disabled={save.isPending}>
            {save.isPending ? "Saving" : `Save ${saved.name}`}
          </Button>
        </>
      }
    >
      <form
        id={id}
        className="space-y-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div className="space-y-1.5">
          <label htmlFor={`${id}-number`} className="text-sm font-medium">
            Your {saved.name} number
          </label>
          <Input
            id={`${id}-number`}
            type="tel"
            inputMode="tel"
            autoFocus
            value={draft.number}
            onChange={(event) => setDraft({ ...draft, number: event.target.value })}
            placeholder="01XXXXXXXXX"
            aria-invalid={save.isError}
            aria-describedby={save.isError ? `${id}-error` : undefined}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-name`} className="text-sm font-medium">
            Account name (optional)
          </label>
          <Input
            id={`${id}-name`}
            value={draft.accountName ?? ""}
            onChange={(event) => setDraft({ ...draft, accountName: event.target.value })}
            maxLength={80}
            autoComplete="off"
            aria-describedby={`${id}-name-help`}
          />
          <p id={`${id}-name-help`} className="text-xs text-muted">
            The name this {saved.name} account is registered to. Checkout shows it, so customers can see who they're sending money to.
          </p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-type`} className="text-sm font-medium">
            Account type
          </label>
          <select
            id={`${id}-type`}
            value={draft.accountType}
            onChange={(event) => setDraft({ ...draft, accountType: event.target.value as AccountType })}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
          >
            {Object.entries(ACCOUNT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${id}-instructions`} className="text-sm font-medium">
            Extra instructions for customers (optional)
          </label>
          <textarea
            id={`${id}-instructions`}
            rows={2}
            maxLength={1000}
            value={draft.instructions}
            onChange={(event) => setDraft({ ...draft, instructions: event.target.value })}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:text-sm"
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-medium">Offer {saved.name} at checkout</span>
          <Switch checked={draft.enabled} onCheckedChange={(enabled) => setDraft({ ...draft, enabled })} aria-label={`Offer ${saved.name} at checkout`} />
        </div>
        {save.isError && (
          <p id={`${id}-error`} role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
            {getErrorMessage(save.error, `Couldn't save ${saved.name}. Check your connection and try again.`)}
          </p>
        )}
      </form>
    </Dialog>
  );
}
