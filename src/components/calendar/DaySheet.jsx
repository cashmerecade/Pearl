import { Check, Pencil, Plus } from "lucide-react";
import Sheet from "@/components/pearl/Sheet";
import { dayLabel } from "@/lib/calendar";
import { money2 } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function DaySheet({
  open,
  onClose,
  day,
  bills,
  reminders,
  onToggleBill,
  onToggleReminder,
  onEditReminder,
  onAdd,
}) {
  const empty = !bills.length && !reminders.length;

  return (
    <Sheet open={open} onClose={onClose} title={day ? dayLabel(day) : ""}>
      {bills.length ? (
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A89C8B]">Bills due</p>
          <ul className="mt-2 space-y-1.5">
            {bills.map((bill) => (
              <li key={bill.id}>
                <button
                  type="button"
                  onClick={() => onToggleBill(bill)}
                  className="press flex w-full items-center gap-3 rounded-2xl bg-white/60 px-3.5 py-2.5 text-left"
                >
                  <span
                    className={cn(
                      "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border",
                      bill.paid ? "border-[#A98CA6] bg-[#A98CA6]" : "border-[#4A3E30]/20",
                    )}
                  >
                    {bill.paid ? <Check className="h-3 w-3 text-[#FBF8F3]" strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-[13px]",
                        bill.paid ? "text-[#A89C8B] line-through" : "text-[#262320]",
                      )}
                    >
                      {bill.name}
                    </span>
                    <span className="block text-[10.5px] text-[#A89C8B]">{bill.paid ? "Paid" : "Due"}</span>
                  </span>
                  <span className="num shrink-0 text-[13px] font-medium text-[#262320]">
                    {money2(bill.amount)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {reminders.length ? (
        <div className={bills.length ? "mt-5" : ""}>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#A89C8B]">Reminders</p>
          <ul className="mt-2 space-y-1.5">
            {reminders.map((reminder) => {
              const done = reminder.last_done === day;
              return (
                <li
                  key={reminder.id}
                  className="flex items-center gap-1 rounded-2xl bg-white/60 px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onToggleReminder(reminder)}
                    className="press flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={cn(
                        "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border",
                        done ? "border-[#A98CA6] bg-[#A98CA6]" : "border-[#4A3E30]/20",
                      )}
                    >
                      {done ? <Check className="h-3 w-3 text-[#FBF8F3]" strokeWidth={3} /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-[13px]",
                          done ? "text-[#A89C8B] line-through" : "text-[#262320]",
                        )}
                      >
                        {reminder.title}
                      </span>
                      <span className="block text-[10.5px] text-[#A89C8B]">
                        {reminder.kind === "health" ? "Health" : "Money"}
                        {reminder.time ? ` · ${reminder.time}` : ""}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit ${reminder.title}`}
                    onClick={() => onEditReminder(reminder)}
                    className="press flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#A89C8B] hover:bg-white/80"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {empty ? (
        <p className="rounded-2xl bg-white/60 px-4 py-5 text-center text-[12.5px] text-[#8A8378]">
          Nothing on this day yet.
        </p>
      ) : null}

      <button
        type="button"
        onClick={onAdd}
        className="press mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#C1A9BD] py-3 text-[13px] font-medium text-[#2A2621]"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        Add a reminder
      </button>
    </Sheet>
  );
}