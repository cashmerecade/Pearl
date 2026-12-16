import CountUp from "@/components/pearl/CountUp";
import TrendChart from "@/components/pearl/TrendChart";
import { money, money2 } from "@/lib/format";

export default function NetWorthCard({ netWorth, change, history }) {
  return (
    <section className="pearl-card p-6">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Net worth</span>
        {change ? (
          <span className="num rounded-full bg-[#E9DEE9] px-2.5 py-1 text-[11px] text-[#5F6E58]">
            {change > 0 ? "+" : "−"}
            {money(Math.abs(change))} this month
          </span>
        ) : null}
      </div>
      <p className="num mt-2 text-[36px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
        <CountUp value={netWorth} format={(v) => money2(v)} duration={1100} />
      </p>
      {history.length > 1 ? (
        <div className="mt-4">
          <TrendChart data={history} height={132} />
        </div>
      ) : (
        <p className="mt-3 text-[11.5px] leading-relaxed text-[#8A8378]">
          Your net worth history starts building today — Pearl records it each time you visit.
        </p>
      )}
    </section>
  );
}