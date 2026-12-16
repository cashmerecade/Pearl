import { useMemo, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import DailyStrip from "@/components/calendar/DailyStrip";
import DaySheet from "@/components/calendar/DaySheet";
import MonthGrid from "@/components/calendar/MonthGrid";
import ReminderSheet from "@/components/calendar/ReminderSheet";
import PageTitle from "@/components/pearl/PageTitle";
import { monthGrid, occursOn, shiftMonth, toKey } from "@/lib/calendar";
import { archiveReminder, getCalendar, saveReminder, setReminderDone } from "@/lib/calendar-fns";
import { setBillPaid } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/calendar")({
  validateSearch: (search) => ({
    month: typeof search.month === "string" ? search.month : undefined,
  }),
  loaderDeps: ({ search }) => ({ month: search.month }),
  loader: ({ deps }) => getCalendar({ data: { month: deps.month } }),
  head: () => ({ meta: [{ title: "Calendar · Pearl" }] }),
  component: CalendarPage,
});

function CalendarPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const payBill = useServerFn(setBillPaid);
  const markDone = useServerFn(setReminderDone);
  const save = useServerFn(saveReminder);
  const archive = useServerFn(archiveReminder);

  const today = toKey(new Date());
  const [day, setDay] = useState(null);
  const [sheet, setSheet] = useState(null);

  const grid = useMemo(() => monthGrid(data.month), [data.month]);

  const marks = useMemo(() => {
    const next = {};
    for (const cell of grid) {
      const bills = data.bills.filter((bill) => bill.due_date === cell.key).length;
      const reminders = data.reminders.filter((reminder) => occursOn(reminder, cell.key)).length;
      if (bills || reminders) next[cell.key] = { bills, reminders };
    }
    return next;
  }, [grid, data.bills, data.reminders]);

  const dayBills = day ? data.bills.filter((bill) => bill.due_date === day) : [];
  const dayReminders = day ? data.reminders.filter((reminder) => occursOn(reminder, day)) : [];
  const habits = data.reminders
    .filter((reminder) => reminder.kind === "health" && occursOn(reminder, today))
    .map((reminder) => ({ ...reminder, today }));

  const toggleBill = async (bill) => {
    await payBill({ data: { id: bill.id, paid: !bill.paid } });
    router.invalidate();
  };

  const toggleReminder = async (reminder) => {
    await markDone({ data: { id: reminder.id, date: day || today, done: reminder.last_done !== (day || today) } });
    router.invalidate();
  };

  const submit = async (form) => {
    await save({ data: { id: sheet?.reminder?.id, ...form } });
    setSheet(null);
    router.invalidate();
  };

  const remove = async (id) => {
    await archive({ data: { id } });
    setSheet(null);
    router.invalidate();
  };

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow="Bills and reminders"
        title="Calendar"
        subtitle="What's due this month, plus the small habits between."
      />

      <section className="pearl-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/calendar"
            search={{ month: shiftMonth(data.month, -1) }}
            className="press flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-[#6B6156]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
          </Link>
          <p className="text-[13.5px] font-medium text-[#262320]">{data.label}</p>
          <Link
            to="/calendar"
            search={{ month: shiftMonth(data.month, 1) }}
            className="press flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-[#6B6156]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
          </Link>
        </div>

        <MonthGrid grid={grid} marks={marks} selected={day} today={today} onSelect={setDay} />

        <div className="mt-4 flex items-center gap-4 border-t border-[#4A3E30]/8 pt-3 text-[10.5px] text-[#A89C8B]">
          <span className="flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-[#8A6F87]" /> Bill
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-[#C1A9BD]" /> Reminder
          </span>
        </div>
      </section>

      <DailyStrip items={habits} onToggle={toggleReminder} />

      <button
        type="button"
        onClick={() => setSheet({ reminder: null, date: day || today })}
        className="press flex w-full items-center justify-center gap-2 rounded-full bg-[#C1A9BD] py-3 text-[13px] font-medium text-[#2A2621]"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        Add a reminder
      </button>

      <DaySheet
        open={Boolean(day)}
        onClose={() => setDay(null)}
        day={day}
        bills={dayBills}
        reminders={dayReminders}
        onToggleBill={toggleBill}
        onToggleReminder={toggleReminder}
        onEditReminder={(reminder) => {
          setDay(null);
          setSheet({ reminder, date: reminder.date });
        }}
        onAdd={() => setSheet({ reminder: null, date: day || today })}
      />

      <ReminderSheet
        open={Boolean(sheet)}
        onClose={() => setSheet(null)}
        reminder={sheet?.reminder || null}
        defaultDate={sheet?.date || today}
        onSave={submit}
        onDelete={remove}
      />
    </div>
  );
}