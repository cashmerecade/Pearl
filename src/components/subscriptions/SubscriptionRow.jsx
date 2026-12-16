import { money2 } from "@/lib/format";
import { cn } from "@/lib/utils";

const CADENCE = { weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };

const nextLabel = (iso) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";

export default function SubscriptionRow({ item, busy, onToggle }) {
  const raised = (item.increase || 0) > 0;
  const ignored = item.status === "ignored";
  const watching = (item.charges || 0) < 3;

  return (
    <li className={cn("flex items-center justify-between gap-3 px-4 py-3.5", ignored && "opacity-60")}>
      <div className="min-w-0">
        <p className="truncate text-[13.5px] text-[#262320]">{item.name}</p>
        <p className="text-[11px] text-[#A89C8B]">
          {watching ? "New · " : ""}
          {CADENCE[item.cadence] || "Monthly"}
          {ignored ? " · muted" : ` · next ${nextLabel(item.next_date)}`}
          {raised && !ignored ? <span className="ml-1.5 text-[#B4735A]">up {money2(item.increase)}</span> : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="num text-[13.5px] font-medium text-[#262320]">{money2(item.amount)}</span>
        <button
          type="button"
          disabled={busy === item.id}
          onClick={() => onToggle(item)}
          className="press rounded-full px-2 py-1 text-[10.5px] text-[#A89C8B] disabled:opacity-40"
        >
          {ignored ? "Restore" : "Mute"}
        </button>
      </div>
    </li>
  );
}