import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Plus } from "lucide-react";
import AccountSheet from "@/components/accounts/AccountSheet";
import BankLink from "@/components/accounts/BankLink";
import NetWorthCard from "@/components/accounts/NetWorthCard";
import PageTitle from "@/components/pearl/PageTitle";
import { getAccountsView } from "@/lib/server-fns";
import { money2 } from "@/lib/format";

export const Route = createFileRoute("/_authed/accounts")({
  loader: () => getAccountsView(),
  head: () => ({ meta: [{ title: "Accounts · Pearl" }] }),
  component: AccountsPage,
});

const GROUPS = [
  { label: "Cash", types: ["checking", "savings"] },
  { label: "Credit", types: ["credit_card"] },
  { label: "Investments", types: ["brokerage", "retirement"] },
  { label: "Loans", types: ["loan"] },
];

function AccountsPage() {
  const data = Route.useLoaderData();
  const [sheet, setSheet] = useState({ open: false, account: null });

  const open = (account = null) => setSheet({ open: true, account });

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow="Everything in one place"
        title="Accounts"
        subtitle="Checking, savings, cards, investments and loans."
      />

      <BankLink />

      {data.accounts.length ? (
        <>
          <NetWorthCard netWorth={data.netWorth} change={data.change} history={data.history} />

          {GROUPS.map((group) => {
            const items = data.accounts.filter((account) => group.types.includes(account.type));
            if (!items.length) return null;
            return (
              <section key={group.label}>
                <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">{group.label}</h2>
                <div className="pearl-card overflow-hidden p-0">
                  {items.map((account) => (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => open(account)}
                      className="press flex w-full items-center justify-between gap-3 border-b border-[#4A3E30]/8 px-4 py-3.5 text-left last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] text-[#262320]">{account.name}</p>
                        <p className="text-[11px] text-[#A89C8B]">
                          {[account.institution, account.note].filter(Boolean).join(" · ") || "No details yet"}
                        </p>
                      </div>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="num text-[13.5px] font-medium text-[#262320]">
                          {money2(Math.abs(account.balance || 0))}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-[#C0B4A3]" strokeWidth={1.6} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      ) : (
        <div className="pearl-card p-8 text-center">
          <p className="text-[14px] text-[#3A342C]">No accounts yet.</p>
          <p className="mt-1.5 text-[12.5px] text-[#8A8378]">Add your first balance to see net worth build.</p>
        </div>
      )}

      <button
        type="button"
        onClick={() => open(null)}
        className="press pearl-card flex w-full items-center gap-3 p-4 text-left"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7DBE6]">
          <Plus className="h-3.5 w-3.5 text-[#6B6156]" strokeWidth={1.7} />
        </span>
        <span className="flex-1 text-[13px] text-[#3A342C]">Add an account</span>
        <ChevronRight className="h-4 w-4 text-[#C0B4A3]" strokeWidth={1.6} />
      </button>

      <AccountSheet open={sheet.open} onClose={() => setSheet({ open: false, account: null })} account={sheet.account} />
    </div>
  );
}