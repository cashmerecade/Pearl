export function toKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthKey(date = new Date()) {
  return toKey(date).slice(0, 7);
}

export function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function monthLabel(key) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function shiftMonth(key, delta) {
  const [year, month] = key.split("-").map(Number);
  return monthKey(new Date(year, month - 1 + delta, 1));
}

export function monthGrid(key) {
  const [year, month] = key.split("-").map(Number);
  const lead = new Date(year, month - 1, 1).getDay();
  const total = daysInMonth(year, month - 1);
  const cells = [];

  for (let index = lead; index > 0; index -= 1) {
    const date = new Date(year, month - 1, 1 - index);
    cells.push({ key: toKey(date), day: date.getDate(), inMonth: false });
  }
  for (let day = 1; day <= total; day += 1) {
    cells.push({ key: `${key}-${String(day).padStart(2, "0")}`, day, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const last = new Date(`${cells[cells.length - 1].key}T00:00:00`);
    last.setDate(last.getDate() + 1);
    cells.push({ key: toKey(last), day: last.getDate(), inMonth: false });
  }
  return cells;
}

export function occursOn(reminder, dayKey) {
  const start = reminder?.date;
  if (!start || dayKey < start) return false;
  const recurrence = reminder.recurrence || "none";
  if (recurrence === "none") return dayKey === start;
  if (recurrence === "daily") return true;

  const from = new Date(`${start}T00:00:00`);
  const day = new Date(`${dayKey}T00:00:00`);
  if (recurrence === "weekly") return from.getDay() === day.getDay();
  if (recurrence === "monthly") {
    return day.getDate() === Math.min(from.getDate(), daysInMonth(day.getFullYear(), day.getMonth()));
  }
  return false;
}

export function dayLabel(dayKey) {
  return new Date(`${dayKey}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function repeatLabel(recurrence) {
  if (recurrence === "daily") return "Every day";
  if (recurrence === "weekly") return "Every week";
  if (recurrence === "monthly") return "Every month";
  return "One time";
}