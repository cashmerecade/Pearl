import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import Sheet from "@/components/pearl/Sheet";
import { createAccount, deleteAccount, updateAccount } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

const TYPES = [
  { key: "checking", label: "Checking" },
  { key: "savings", label: "Savings" },
  { key: "credit_card", label: "Credit card" },
  { key: "brokerage", label: "Brokerage" },
  { key: "retirement", label: "Retirement" },
  { key: "loan", label: "Loan" },
];

const field =
  "w-full rounded-2xl border border-[#4A3E30]/12 bg-white/75 px-4 py-2.5 text-[13.5px] text-[#262320] placeholder:text-[#B0A493] focus:border-[#4A3E30]/30 focus:outline-none";

const toForm = (account) => ({
  name: account?.name || "",
  type: account?.type || "checking",
  balance: account?.balance != null ? String(account.balance) : "",
  institution: account?.institution || "",
  note: account?.note || "",
  apr: account?.apr != null ? String(account.apr) : "",
  min_payment: account?.min_payment != null ? String(account.min_payment) : "",
  original_balance: account?.original_balance != null ? String(account.original_balance) : "",
  contributed_amount: account?.contributed_amount != null ? String(account.contributed_amount) : "",
});

const num = (value) => {
  const parsed = Number.parseFloat(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

export default function AccountSheet({ open, onClose, account }) {
  const router = useRouter();
  const create = useServerFn(createAccount);
  const update = useServerFn(updateAccount);
  const remove = useServerFn(deleteAccount);
  const [form, setForm] = useState(toForm(account));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(toForm(account));
  }, [open, account]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const isDebt = form.type === "credit_card" || form.type === "loan";
  const isInvest = form.type === "brokerage" || form.type === "retirement";

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Give the account a name");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      type: form.type,
      balance: num(form.balance),
      institution: form.institution.trim() || undefined,
      note: form.note.trim() || undefined,
      ...(isDebt
        ? {
            apr: num(form.apr),
            min_payment: num(form.min_payment),
            original_balance: num(form.original_balance) || num(form.balance),
          }
        : {}),
      ...(isInvest ? { contributed_amount: num(form.contributed_amount) } : {}),
    };
    try {
      if (account) await update({ data: { id: account.id, ...payload } });
      else await create({ data: payload });
      router.invalidate();
      toast.success(account ? "Account updated" : "Account added");
      onClose();
    } catch (error) {
      toast.error(error?.message || "Couldn't save that account");
    } finally {
      setSaving(false);
    }
  };

  const destroy = async () => {
    if (!account) return;
    setSaving(true);
    await remove({ data: { id: account.id } });
    router.invalidate();
    toast.success("Account removed");
    setSaving(false);
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={account ? "Edit account" : "Add an account"}
      description="Balances are what you see today. Pearl keeps them private to you."
    >
      <div className="space-y-3">
        <input className={field} placeholder="Account name" value={form.name} onChange={set("name")} />
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((type) => (
            <button
              key={type.key}
              type="button"
              onClick={() => setForm((current) => ({ ...current, type: type.key }))}
              className={cn(
                "rounded-2xl px-2 py-2 text-[12px] transition-colors",
                form.type === type.key
                  ? "bg-[#C1A9BD] font-medium text-[#2A2621]"
                  : "border border-[#4A3E30]/10 bg-white/70 text-[#6B6156]",
              )}
            >
              {type.label}
            </button>
          ))}
        </div>
        <input className={field} placeholder="Current balance" inputMode="decimal" value={form.balance} onChange={set("balance")} />
        <input className={field} placeholder="Bank or broker (optional)" value={form.institution} onChange={set("institution")} />
        <input className={field} placeholder="Note, like •• 2214 (optional)" value={form.note} onChange={set("note")} />
        {isDebt ? (
          <div className="grid grid-cols-3 gap-2">
            <input className={field} placeholder="APR %" inputMode="decimal" value={form.apr} onChange={set("apr")} />
            <input className={field} placeholder="Min pay" inputMode="decimal" value={form.min_payment} onChange={set("min_payment")} />
            <input
              className={field}
              placeholder="Started at"
              inputMode="decimal"
              value={form.original_balance}
              onChange={set("original_balance")}
            />
          </div>
        ) : null}
        {isInvest ? (
          <input
            className={field}
            placeholder="Total you've put in"
            inputMode="decimal"
            value={form.contributed_amount}
            onChange={set("contributed_amount")}
          />
        ) : null}

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="press w-full rounded-full bg-[#C1A9BD] py-3 text-[13.5px] font-medium text-[#2A2621] disabled:opacity-50"
        >
          {saving ? "Saving…" : account ? "Save changes" : "Add account"}
        </button>
        {account ? (
          <button
            type="button"
            onClick={destroy}
            disabled={saving}
            className="press flex w-full items-center justify-center gap-2 rounded-full py-2 text-[12.5px] text-[#B4735A]"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
            Remove this account and its transactions
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}