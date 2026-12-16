import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export default function HabitsPill({ habits, insight }) {
  if (!habits?.total) return null;

  return (
    <div className="space-y-2">
      <Link
        to="/calendar"
        className="press pearl-soft inline-flex items-center gap-2 rounded-full border border-white/80 px-3.5 py-1.5"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#C1A9BD]" />
        <span className="text-[11.5px] text-[#3A342C]">
          Today's Habits ({habits.done} of {habits.total})
        </span>
        <ChevronRight className="h-3 w-3 text-[#C0B4A3]" strokeWidth={1.8} />
      </Link>
      {insight ? <p className="px-1 text-[11px] leading-relaxed text-[#A89C8B]">{insight}</p> : null}
    </div>
  );
}