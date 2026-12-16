import { ChevronRight } from "lucide-react";

export default function Row({ icon: Icon, label, value, onClick, danger, last }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press flex w-full items-center gap-3 px-4 py-3.5 text-left ${
        last ? "" : "border-b border-[#4A3E30]/8"
      }`}
    >
      {Icon ? (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E7DBE6]">
          <Icon className="h-3.5 w-3.5 text-[#6B6156]" strokeWidth={1.7} />
        </span>
      ) : null}
      <span className={`flex-1 text-[13.5px] ${danger ? "text-[#B4735A]" : "text-[#262320]"}`}>{label}</span>
      {value ? <span className="text-[12px] text-[#A89C8B]">{value}</span> : null}
      {danger ? null : <ChevronRight className="h-4 w-4 text-[#C0B4A3]" strokeWidth={1.6} />}
    </button>
  );
}