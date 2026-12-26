import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import api, { getErrorMessage } from "@/lib/api";
import { PAYMENT_METHODS_KEY, WALLETS, type AccountType, type MethodSettings } from "@/lib/payments";

/** With what the checkout tells customers to choose in their app */
const ACCOUNT_LABELS: Record<AccountType, string> = {
  personal: "Personal: Send Money",
  merchant: "Merchant: Payment",
  agent: "Agent: Cash Out",
};

/** The numbers customers pay to, one form per wallet. A wallet that is off isn't shown at checkout. */
export function PaymentMethodSettings({ methods }: { methods: MethodSettings[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {methods.map((method) => (
        // Remounted after a save, so the form shows what was stored
        <MethodForm key={`${method.method}-${method.updatedAt}`} saved={method} />
      ))}
    </div>
  );
}

function MethodForm({ saved }: { saved: MethodSettings }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(saved);
  const id = `method-${saved.method}`;
  const changed =
    draft.number !== saved.number || draft.accountType !== saved.accountType || draft.instructions !== saved.instructions || draft.enabled !== saved.enabled;

  const save = useMutation({
    mutationFn: async () => {
      const { number, accountType, instructions, enabled } = draft;
      return (await api.put(`/admin/payment-methods/${saved.method}`, { number, accountType, instructions, enabled })).data.data as MethodSettings[];
    },
    onSuccess: (data) => {
      queryClient.setQueryData(PAYMENT_METHODS_KEY, data);
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
      toast.add(`${saved.name} ${draft.enabled ? "saved; customers can pay with it now" : "is off at checkout"}`, "success");
    },
    onError: (error) => toast.add(getErrorMessage(error, `Couldn't save ${saved.name}`), "error"),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: WALLETS[saved.method].color }} aria-hidden />
          {saved.name}
        </CardTitle>
        <Switch checked={draft.enabled} onCheckedChange={(enabled) => setDraft({ ...draft, enabled })} aria-label={`Offer ${saved.name} at checkout`} />
      </CardHeader>
      <CardContent>
        <form
          className="space-y-3"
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
              value={draft.number}
              // Typing the first number means it should be used
              onChange={(event) => setDraft({ ...draft, number: event.target.value, enabled: saved.number ? draft.enabled : Boolean(event.target.value) })}
              placeholder="01XXXXXXXXX"
            />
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
              Extra instructions (optional)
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
          <Button type="submit" size="sm" className="h-9" disabled={!changed || save.isPending}>
            {save.isPending ? "Saving" : `Save ${saved.name}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
