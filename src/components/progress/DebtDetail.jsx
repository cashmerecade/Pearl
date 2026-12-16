import { useState } from "react";
import Bar from "@/components/pearl/Bar";
import TrendChart from "@/components/pearl/TrendChart";
import { simulatePayoff } from "@/lib/finance";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function DebtDetail({ debt, history }) {
  const [method, setMethod] = useState("avalanche");
  const [extra, setExtra] = useState(100);

  const ordered = [...debt.debts].sort((a, b) => (method === "avalanche" ? b.apr - a.apr : a.balance - b.balance));
  const plan = simulatePayoff(debt.debts, extra, method);
  const other = simulatePayoff(debt.debts, extra, method === "avalanche" ? "snowball" : "avalanche");

  return (
    <>
      <section className="pearl-card p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Paid off</span>
          <span className="num text-[12px] text-[#8A8378]">{money(debt.total)} left</span>
        </div>
        <p className="num mt-2 text-[34px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
          {money(debt.paid)}
        </p>
        <div className="mt-4">
          <Bar value={debt.paid} max={debt.original || 1} height={6} />
        </div>
        <p className="mt-3 text-[11.5px] text-[#8A8378]">
          of {money(debt.original)} · minimums {money(debt.minimum)} a month
        </p>
      </section>

      {debt.debts.length ? (
        <section className="pearl-card p-6">
          <h2 className="text-[14px] font-medium text-[#262320]">Pick a method</h2>
          <div className="mt-3 flex rounded-full bg-[#E7DBE6]/70 p-1">
            {[
              { key: "avalanche", label: "Avalanche" },
              { key: "snowball", label: "Snowball" },
            ].map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setMethod(option.key)}
                className={cn(
                  "flex-1 rounded-full py-2 text-[12.5px] transition-all duration-300",
                  method === option.key
                    ? "bg-white font-medium text-[#262320] shadow-[0_6px_16px_-12px_rgba(64,52,40,0.7)]"
                    : "text-[#8A8378]",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3">
            <span className="text-[12px] text-[#6B6156]">Extra each month</span>
            <div className="flex items-center gap-2">
              {[0, 50, 100, 200].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setExtra(amount)}
                  className={cn(
                    "num rounded-full px-2.5 py-1 text-[11.5px]",
                    extra === amount ? "bg-[#C1A9BD] text-[#2A2621]" : "text-[#8A8378]",
                  )}
                >
                  {amount === 0 ? "None" : `$${amount}`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/60 px-4 py-3">
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">Debt free in</p>
              <p className="num mt-1 text-[18px] font-medium text-[#262320]">{plan.months} months</p>
            </div>
            <div className="rounded-2xl bg-white/60 px-4 py-3">
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">Interest paid</p>
              <p className="num mt-1 text-[18px] font-medium text-[#262320]">{money(plan.interest)}</p>
            </div>
          </div>

          <p className="mt-4 text-[11.5px] leading-relaxed text-[#8A8378]">
            {method === "avalanche" ? "Highest rate first." : "Smallest balance first."} The other method would take{" "}
            {other.months} months and {money(other.interest)} in interest.
          </p>

          <ol className="mt-4 space-y-2">
            {ordered.map((item, index) => (
              <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-white/50 px-4 py-2.5">
                <span className="num flex h-5 w-5 items-center justify-center rounded-full bg-[#E7DBE6] text-[10.5px] text-[#6B6156]">
                  {index + 1}
                </span>
                <span className="flex-1 text-[13px] text-[#3A342C]">{item.name}</span>
                <span className="num text-[11.5px] text-[#8A8378]">
                  {money(item.balance)} · {item.apr}%
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="pearl-card p-6">
          <p className="text-[13px] text-[#3A342C]">No balances owed right now.</p>
          <p className="mt-1.5 text-[12px] text-[#8A8378]">Add a credit card or loan in Accounts to plan a payoff.</p>
        </section>
      )}

      <section className="pearl-card p-6">
        <h2 className="text-[14px] font-medium text-[#262320]">Balance history</h2>
        {history.length > 1 ? (
          <div className="mt-4">
            <TrendChart data={history} height={140} />
          </div>
        ) : (
          <p className="mt-2 text-[12px] leading-relaxed text-[#8A8378]">
            Pearl records your balances each day you visit, so this fills in over time.
          </p>
        )}
      </section>
    </>
  );
}