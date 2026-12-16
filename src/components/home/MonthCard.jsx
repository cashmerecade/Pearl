import CountUp from "@/components/pearl/CountUp";
import { money } from "@/lib/format";

export default function MonthCard({ month }) {
  const rows = [
    { key: "spent", label: "Spent", value: month.spent },
    { key: "income", label: "Came in", value: month.income },
    { key: "saved", label: "Set aside", value: month.saved },
  ];

  return (
    <section className="pearl-card p-6">
      <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[#262320]">{month.label} so far</h2>
      <div className="mt-4 grid grid-cols-3">
        {rows.map((row, index) => (
          <div key={row.key} className={index > 0 ? "border-l border-[#4A3E30]/8 pl-4" : ""}>
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">{row.label}</p>
            <p className="num mt-1.5 text-[15px] font-medium text-[#262320]">
              <CountUp value={row.value} format={(v) => money(v)} duration={1100} />
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}