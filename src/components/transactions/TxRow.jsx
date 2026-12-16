import { categoryTint } from "@/lib/sampleData";
import { money2 } from "@/lib/format";

export default function TxRow({ tx, onSelect }) {
  const tint = categoryTint[tx.category] || "#E7DEE6";

  return (
    <button
      type="button"
      onClick={() => onSelect(tx)}
      className="press flex w-full items-center gap-3 border-b border-[#4A3E30]/8 px-4 py-3 text-left last:border-b-0"
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11.5px] font-medium text-[#4A4137]"
        style={{ background: tint }}
      >
        {tx.merchant.slice(0, 1)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] text-[#262320]">{tx.merchant}</span>
        <span className="block truncate text-[11px] text-[#A89C8B]">{tx.category}</span>
      </span>
      <span
        className={`num shrink-0 text-[13.5px] ${tx.amount > 0 ? "text-[#6F7A68]" : "text-[#262320]"}`}
      >
        {tx.amount > 0 ? "+" : ""}
        {money2(tx.amount)}
      </span>
    </button>
  );
}