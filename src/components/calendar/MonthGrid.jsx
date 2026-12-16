import { cn } from "@/lib/utils";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export default function MonthGrid({ grid, marks, selected, today, onSelect }) {
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 pb-2">
        {WEEKDAYS.map((label, index) => (
          <span
            key={`${label}-${index}`}
            className="text-center text-[9.5px] uppercase tracking-[0.14em] text-[#B0A493]"
          >
            {label}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map((cell) => {
          const mark = marks[cell.key] || { bills: 0, reminders: 0 };
          const isSelected = selected === cell.key;
          const isToday = today === cell.key;
          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => onSelect(cell.key)}
              className={cn(
                "press flex h-11 flex-col items-center justify-center rounded-2xl transition-colors",
                !cell.inMonth && "opacity-35",
                isSelected
                  ? "bg-[#C1A9BD]"
                  : isToday
                    ? "bg-white/70 ring-1 ring-[#C1A9BD]"
                    : "hover:bg-white/60",
              )}
            >
              <span
                className={cn(
                  "num text-[12.5px] leading-none",
                  isSelected ? "font-medium text-[#2A2621]" : "text-[#3A342C]",
                )}
              >
                {cell.day}
              </span>
              <span className="mt-1 flex h-1 items-center gap-0.5">
                {mark.bills ? (
                  <span className={cn("h-1 w-1 rounded-full", isSelected ? "bg-[#2A2621]" : "bg-[#8A6F87]")} />
                ) : null}
                {mark.reminders ? (
                  <span
                    className={cn("h-1 w-1 rounded-full", isSelected ? "bg-[#2A2621]/55" : "bg-[#C1A9BD]")}
                  />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}