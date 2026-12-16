import { useState } from "react";
import Bar from "@/components/pearl/Bar";
import CountUp from "@/components/pearl/CountUp";
import Ring from "@/components/pearl/Ring";
import { money } from "@/lib/format";

export default function RingCard({ month, alert }) {
  const hasBudget = month.budget > 0;
  const left = Math.max(month.left, 0);
  const days = Math.max(month.daysLeft || 1, 1);
  const perDay = left / days;
  const [daily, setDaily] = useState(false);

  return (
    <section className="pearl-card p-6">
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDaily((current) => !current)}
          aria-label={daily ? "Show the month total left to spend" : "Show the daily safe-to-spend pace"}
          className="press rounded-full"
        >
          <Ring value={hasBudget ? left : 0} max={month.budget || 1}>
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-[#A89C8B]">
              {daily ? "Safe to spend / day" : "Left to spend"}
            </p>
            <p className="num mt-1.5 text-[36px] font-medium leading-none text-[#262320]">
              <CountUp key={daily ? "daily" : "total"} value={daily ? perDay : left} format={(v) => money(v)} />
            </p>
            <p className="mt-2 text-[11.5px] text-[#8A8378]">
              {daily
                ? `${days} day${days === 1 ? "" : "s"} left this month`
                : hasBudget
                  ? `of ${money(month.budget)} this month`
                  : "no monthly limits yet"}
            </p>
          </Ring>
        </button>
        <p className="mt-4 text-[12px] text-[#8A8378]">
          {daily
            ? `${money(left)} left · tap for the total`
            : `${month.daysLeft} days left in ${month.label.split(" ")[0]} · tap for daily pace`}
        </p>
        {alert ? (
          <p className="mt-2 flex items-center gap-1.5 rounded-full bg-[#F1E2ED] px-3 py-1 text-[11px] text-[#96674F]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C08B6F]" />
            {alert}
          </p>
        ) : null}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#4A3E30]/8 pt-5">
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">Spent</p>
          <p className="num mt-1 text-[16px] font-medium text-[#262320]">
            <CountUp value={month.spent} format={(v) => money(v)} duration={1000} />
          </p>
        </div>
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">Budget used</p>
          <div className="mt-2 flex items-center gap-2">
            <Bar value={month.spent} max={month.budget || 1} height={5} />
            <span className="num shrink-0 text-[11.5px] text-[#8A8378]">
              {hasBudget ? `${Math.round((month.spent / month.budget) * 100)}%` : "—"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}