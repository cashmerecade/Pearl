import { useEffect, useState } from "react";
import Sheet from "@/components/pearl/Sheet";
import { cn } from "@/lib/utils";

const KINDS = [
  { key: "finance", label: "Money" },
  { key: "health", label: "Health" },
];

const REPEATS = [
  { key: "none", label: "Once" },
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

const field =
  "w-full rounded-2xl border border-[#4A3E30]/12 bg-white/70 px-4 py-2.5 text-[13.5px] text-[#262320] outline-none placeholder:text-[#B0A493]";

export default function ReminderSheet({ open, onClose, reminder, defaultDate, onSave, onDelete }) {
  const [form, setForm] = useState({ title: "", kind: "finance", recurrence: "none", date: defaultDate, time: "" });

  useEffect(() => {
    if (!open) return;
    setForm(
      reminder
        ? {
            title: reminder.title || "",
            kind: reminder.kind || "finance",
            recurrence: reminder.recurrence || "none",
            date: reminder.date || defaultDate,
            time: reminder.time || "",
          }
        : { title: "", kind: "finance", recurrence: "none", date: defaultDate, time: "" },
    );
  }, [open, reminder?.id, defaultDate]);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={reminder ? "Edit reminder" : "New reminder"}
      description="Money things belong here too — rent, transfers, card due dates."
    >
      <div className="space-y-3">
        <input
          className={field}
          placeholder="Drink water, gym time, rent…"
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
        />

        <div className="flex gap-2">
          {KINDS.map((kind) => (
            <button
              key={kind.key}
              type="button"
              onClick={() => setForm((current) => ({ ...current, kind: kind.key }))}
              className={cn(
                "flex-1 rounded-2xl px-2 py-2 text-[12px] transition-colors",
                form.kind === kind.key
                  ? "bg-[#C1A9BD] font-medium text-[#2A2621]"
                  : "border border-[#4A3E30]/10 bg-white/70 text-[#6B6156]",
              )}
            >
              {kind.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {REPEATS.map((repeat) => (
            <button
              key={repeat.key}
              type="button"
              onClick={() => setForm((current) => ({ ...current, recurrence: repeat.key }))}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11.5px] transition-colors",
                form.recurrence === repeat.key
                  ? "bg-[#C1A9BD] font-medium text-[#2A2621]"
                  : "border border-[#4A3E30]/10 bg-white/70 text-[#6B6156]",
              )}
            >
              {repeat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            className={field}
            type="date"
            value={form.date}
            onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
          />
          <input
            className={field}
            type="time"
            value={form.time}
            onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))}
          />
        </div>

        <button
          type="button"
          onClick={() => onSave(form)}
          disabled={!form.title.trim() || !form.date}
          className="press w-full rounded-full bg-[#C1A9BD] py-3 text-[13.5px] font-medium text-[#2A2621] disabled:opacity-40"
        >
          {reminder ? "Save reminder" : "Add reminder"}
        </button>

        {reminder ? (
          <button
            type="button"
            onClick={() => onDelete(reminder.id)}
            className="w-full py-1 text-[12px] text-[#96674F]"
          >
            Remove reminder
          </button>
        ) : null}
      </div>
    </Sheet>
  );
}