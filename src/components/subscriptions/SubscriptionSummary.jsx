import CountUp from "@/components/pearl/CountUp";
import { money, money2 } from "@/lib/format";

const nextLabel = (iso) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : null;

export default function SubscriptionSummary({ monthly, yearly, count, next }) {
  const upcoming = nextLabel(next?.date);

  return (
    <section className="pearl-card p-6">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Every month</span>
        <span className="text-[11px] text-[#8A8378]">
          {count} {count === 1 ? "subscription" : "subscriptions"}
        </span>
      </div>
      <p className="num mt-2 text-[34px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
        <CountUp value={monthly} format={(v) => money(v)} duration={900} />
      </p>
      <p className="mt-2 text-[11.5px] text-[#8A8378]">
        {money2(yearly)} a year
        {upcoming ? ` · next is ${next.name} on ${upcoming}` : ""}
      </p>
    </section>
  );
}