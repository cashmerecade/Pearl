import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Repeat } from "lucide-react";
import Sheet from "@/components/pearl/Sheet";
import { money2 } from "@/lib/format";

export default function RecurringCard({ items }) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  const raised = items.filter((item) => item.amount > item.previous);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="press pearl-card flex w-full items-center gap-3 p-5 text-left"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E7DBE6]">
          <Repeat className="h-4 w-4 text-[#6B6156]" strokeWidth={1.7} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-medium text-[#262320]">{items.length} subscriptions</span>
          <span className="block truncate text-[11.5px] text-[#A89C8B]">
            {raised.length
              ? `${raised[0].name} went up ${money2(raised[0].amount - raised[0].previous)}`
              : "No price changes detected"}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 text-[#C0B4A3]" strokeWidth={1.6} />
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Recurring charges"
        description="Pearl spotted these repeating every month."
      >
        <ul className="divide-y divide-[#4A3E30]/8">
          {items.map((item) => {
            const increased = item.amount > item.previous;
            return (
              <li key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[13.5px] text-[#262320]">{item.name}</p>
                  <p className="text-[11px] text-[#A89C8B]">
                    Monthly · last on{" "}
                    {new Date(`${item.next}T12:00:00`).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                    {increased ? (
                      <span className="ml-1.5 text-[#B47D66]">up from {money2(item.previous)}</span>
                    ) : null}
                  </p>
                </div>
                <span className="num text-[13.5px] text-[#262320]">{money2(item.amount)}</span>
              </li>
            );
          })}
        </ul>
        <Link
          to="/subscriptions"
          onClick={() => setOpen(false)}
          className="press mt-4 flex items-center justify-center gap-1.5 rounded-full bg-[#C1A9BD] py-2.5 text-[12.5px] font-medium text-[#2A2621]"
        >
          Open the subscription tracker
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
        </Link>
      </Sheet>
    </>
  );
}