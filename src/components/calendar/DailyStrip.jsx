import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DailyStrip({ items, onToggle }) {
  if (!items.length) return null;

  return (
    <section className="pearl-card p-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Today's habits</p>
        <p className="text-[11px] text-[#A89C8B]">
          {items.filter((item) => item.last_done === item.today).length} of {items.length}
        </p>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {items.map((item) => {
          const done = item.last_done === item.today;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle(item)}
              className={cn(
                "press flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] transition-colors",
                done
                  ? "bg-[#C1A9BD] font-medium text-[#2A2621]"
                  : "border border-[#4A3E30]/12 bg-white/70 text-[#6B6156]",
              )}
            >
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-full",
                  done ? "bg-[#2A2621]" : "border border-[#4A3E30]/25",
                )}
              >
                {done ? <Check className="h-2.5 w-2.5 text-[#FBF8F3]" strokeWidth={3} /> : null}
              </span>
              {item.title}
            </button>
          );
        })}
      </div>
    </section>
  );
}