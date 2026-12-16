export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const LIABILITY_TYPES = ["credit_card", "loan"];

export const isLiability = (type) => LIABILITY_TYPES.includes(type);
export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const monthLabel = (key) => `${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;
export const shortMonthKey = (key) => MONTHS[Number(key.slice(5, 7)) - 1];
export const shortMonthIso = (iso) => MONTHS[Number(iso.slice(5, 7)) - 1];
export const daysInMonth = (d = new Date()) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
export const daysLeftInMonth = (d = new Date()) => daysInMonth(d) - d.getDate() + 1;

export const sum = (list, pick) => list.reduce((total, item) => total + (pick(item) || 0), 0);

export const spendingTotal = (txs) =>
  sum(txs.filter((t) => t.amount < 0 && !t.is_transfer && !t.is_card_payment), (t) => Math.abs(t.amount));
export const incomeTotal = (txs) => sum(txs.filter((t) => t.amount > 0 && !t.is_transfer), (t) => t.amount);
export const savedTotal = (txs) => sum(txs.filter((t) => t.amount < 0 && t.is_transfer), (t) => Math.abs(t.amount));

export const netWorthOf = (accounts) =>
  sum(accounts, (a) => (isLiability(a.type) ? -Math.abs(a.balance || 0) : Math.abs(a.balance || 0)));

export const monthsToTarget = (remaining, monthly) => (monthly > 0 ? Math.ceil(remaining / monthly) : null);

export const addMonths = (months) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

export const lastMonths = (count) => {
  const out = [];
  const d = new Date();
  d.setDate(1);
  for (let i = count - 1; i >= 0; i -= 1) {
    const copy = new Date(d);
    copy.setMonth(copy.getMonth() - i);
    out.push(monthKey(copy));
  }
  return out;
};

export function simulatePayoff(debts, extra = 0, method = "avalanche") {
  const list = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({ ...d, balance: Number(d.balance), apr: Number(d.apr) || 0, min_payment: Number(d.min_payment) || 0 }));
  if (!list.length) return { months: 0, interest: 0 };

  const budget = Math.max(sum(list, (d) => d.min_payment) + extra, 1);
  let months = 0;
  let interest = 0;

  while (list.some((d) => d.balance > 0.01) && months < 600) {
    months += 1;
    list.forEach((d) => {
      if (d.balance <= 0) return;
      const charge = (d.balance * d.apr) / 100 / 12;
      d.balance += charge;
      interest += charge;
    });
    list.sort((a, b) => (method === "avalanche" ? b.apr - a.apr : a.balance - b.balance));
    let available = budget;
    list.forEach((d) => {
      if (available <= 0 || d.balance <= 0) return;
      const pay = Math.min(d.balance, Math.min(d.min_payment, available));
      d.balance -= pay;
      available -= pay;
    });
    const target = list.find((d) => d.balance > 0.01);
    if (target && available > 0) {
      const pay = Math.min(target.balance, available);
      target.balance -= pay;
      available -= pay;
    }
  }

  return { months, interest: Math.round(interest) };
}