import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { daysInMonth, monthKey, monthLabel, toKey } from "@/lib/calendar";

const STARTERS = [
  { title: "Drink water", kind: "health", recurrence: "daily", time: "08:00" },
  { title: "Schedule gym time", kind: "health", recurrence: "weekly", time: "18:00" },
];

const reminderInput = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(60),
  kind: z.enum(["finance", "health"]),
  recurrence: z.enum(["none", "daily", "weekly", "monthly"]),
  date: z.string().min(8),
  time: z.string().max(5).optional(),
});

export const getCalendar = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ month: z.string().optional() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const month = /^\d{4}-\d{2}$/.test(data.month || "") ? data.month : monthKey(new Date());
    const [year, index] = month.split("-").map(Number);
    const start = `${month}-01`;
    const end = `${month}-${String(daysInMonth(year, index - 1)).padStart(2, "0")}`;

    if ((await base.entities.Reminder.count({})) === 0) {
      const today = toKey(new Date());
      await base.entities.Reminder.bulkCreate(
        STARTERS.map((item) => ({ ...item, date: today, active: true, last_done: "" })),
      );
    }

    const [bills, reminders] = await Promise.all([
      base.entities.Bill.list("-due_date", 200),
      base.entities.Reminder.filter({ active: true }, { sort: "created_date", limit: 200 }),
    ]);

    return {
      month,
      label: monthLabel(month),
      range: { start, end },
      bills: bills.filter((bill) => (bill.due_date || "").startsWith(month)),
      reminders: reminders.items,
    };
  });

export const saveReminder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(reminderInput)
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const payload = {
      title: data.title,
      kind: data.kind,
      recurrence: data.recurrence,
      date: data.date,
      time: data.time || "",
    };
    if (data.id) return base.entities.Reminder.update(data.id, payload);
    return base.entities.Reminder.create({ ...payload, active: true, last_done: "" });
  });

export const setReminderDone = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), date: z.string().min(8), done: z.boolean() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Reminder.update(data.id, { last_done: data.done ? data.date : "" });
    return { ok: true };
  });

export const archiveReminder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Reminder.update(data.id, { active: false });
    return { ok: true };
  });