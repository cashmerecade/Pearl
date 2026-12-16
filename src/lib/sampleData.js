// Stage 1 sample data — realistic figures so every screen can be explored.
export const profile = {
  name: "Maya",
  fullName: "Maya Reyes",
  email: "maya.reyes@example.com",
  initials: "MR",
};

export const month = {
  label: "December",
  budget: 3400,
  spent: 2116,
  income: 5240,
  saved: 450,
  daysLeft: 17,
  leftToSpend: 1284,
};

export const bills = [
  { id: "b1", name: "Rent", due: "Dec 18", amount: 2150 },
  { id: "b2", name: "Electric", due: "Dec 20", amount: 86.4 },
  { id: "b3", name: "Internet", due: "Dec 22", amount: 70 },
  { id: "b4", name: "Gym membership", due: "Dec 26", amount: 44 },
];

export const toReview = [
  { id: "r1", merchant: "Whole Foods", amount: -92.14, date: "Dec 12", reason: "Category unclear" },
  { id: "r2", merchant: "Venmo · Sam", amount: -45, date: "Dec 11", reason: "Could be a transfer" },
  { id: "r3", merchant: "Amazon", amount: -28.99, date: "Dec 10", reason: "New merchant" },
];

export const budgets = {
  spent: 2116,
  limit: 3400,
  categories: [
    { name: "Groceries", spent: 412, limit: 500 },
    { name: "Dining", spent: 264, limit: 300 },
    { name: "Bills", spent: 742, limit: 780 },
    { name: "Transport", spent: 128, limit: 220 },
    { name: "Shopping", spent: 310, limit: 350 },
    { name: "Fun", spent: 260, limit: 400 },
  ],
  history: [
    { m: "Jul", v: 3120 },
    { m: "Aug", v: 2980 },
    { m: "Sep", v: 3240 },
    { m: "Oct", v: 2890 },
    { m: "Nov", v: 3050 },
    { m: "Dec", v: 2116 },
  ],
};

export const emergency = {
  saved: 6200,
  target: 12000,
  monthly: 250,
  finish: "August 2027",
  monthsLeft: 20,
  history: [
    { m: "Jul", v: 4100 },
    { m: "Aug", v: 4450 },
    { m: "Sep", v: 4820 },
    { m: "Oct", v: 5210 },
    { m: "Nov", v: 5680 },
    { m: "Dec", v: 6200 },
  ],
};

export const debt = {
  total: 9300,
  paid: 4850,
  minimum: 320,
  extra: 180,
  avalanche: { months: 21, interest: 1180 },
  snowball: { months: 23, interest: 1792 },
  debts: [
    { id: "d1", name: "Sapphire card", balance: 2100, apr: 22.9 },
    { id: "d2", name: "Auto loan", balance: 5600, apr: 6.4 },
    { id: "d3", name: "Student loan", balance: 1600, apr: 4.8 },
  ],
  history: [
    { m: "Jul", v: 7400 },
    { m: "Aug", v: 6950 },
    { m: "Sep", v: 6420 },
    { m: "Oct", v: 5900 },
    { m: "Nov", v: 5330 },
    { m: "Dec", v: 4850 },
  ],
};

export const investments = {
  value: 28400,
  contributed: 21600,
  gained: 6800,
  history: [
    { m: "Jul", v: 24100 },
    { m: "Aug", v: 25200 },
    { m: "Sep", v: 24800 },
    { m: "Oct", v: 26600 },
    { m: "Nov", v: 27450 },
    { m: "Dec", v: 28400 },
  ],
  holdings: [
    { name: "Index funds", value: 18200 },
    { name: "Target retirement", value: 7800 },
    { name: "Individual stocks", value: 2400 },
  ],
};

export const accountGroups = [
  {
    label: "Cash",
    items: [
      { id: "a1", name: "Everyday checking", type: "Checking", balance: 4820.55, note: "•• 2214" },
      { id: "a2", name: "High-yield savings", type: "HYSA", balance: 6200, note: "4.2% APY" },
    ],
  },
  {
    label: "Credit",
    items: [{ id: "a3", name: "Sapphire card", type: "Credit card", balance: -2100, note: "Due Dec 24" }],
  },
  {
    label: "Investments",
    items: [
      { id: "a4", name: "Brokerage", type: "Brokerage", balance: 12400, note: "Up 4.1% this year" },
      { id: "a5", name: "401(k)", type: "Retirement", balance: 16000, note: "Contributing 8%" },
    ],
  },
  {
    label: "Loans",
    items: [
      { id: "a6", name: "Auto loan", type: "Loan", balance: -5600, note: "6.4% APR" },
      { id: "a7", name: "Student loan", type: "Loan", balance: -1600, note: "4.8% APR" },
    ],
  },
];

export const netWorth = {
  total: 40120.55,
  change: 1240,
  history: [
    { m: "Jun", v: 33200 },
    { m: "Jul", v: 34650 },
    { m: "Aug", v: 35120 },
    { m: "Sep", v: 36480 },
    { m: "Oct", v: 37900 },
    { m: "Nov", v: 38880 },
    { m: "Dec", v: 40120 },
  ],
};

export const transactions = [
  { id: "t1", merchant: "Blue Bottle Coffee", category: "Dining", amount: -6.75, daysAgo: 0 },
  { id: "t2", merchant: "Trader Joe's", category: "Groceries", amount: -64.2, daysAgo: 0 },
  { id: "t3", merchant: "Paycheck · Lumen Studio", category: "Income", amount: 2620, daysAgo: 0 },
  { id: "t4", merchant: "Spotify", category: "Subscriptions", amount: -11.99, daysAgo: 1 },
  { id: "t5", merchant: "Uber", category: "Transport", amount: -18.4, daysAgo: 1 },
  { id: "t6", merchant: "Sweetgreen", category: "Dining", amount: -14.85, daysAgo: 2 },
  { id: "t7", merchant: "Amazon", category: "Shopping", amount: -28.99, daysAgo: 2 },
  { id: "t8", merchant: "Whole Foods", category: "Groceries", amount: -92.14, daysAgo: 3 },
  { id: "t9", merchant: "Netflix", category: "Subscriptions", amount: -17.99, daysAgo: 3 },
  { id: "t10", merchant: "Shell", category: "Transport", amount: -52.3, daysAgo: 4 },
  { id: "t11", merchant: "Transfer to savings", category: "Transfer", amount: -250, daysAgo: 4 },
  { id: "t12", merchant: "Sapphire payment", category: "Credit card payment", amount: -320, daysAgo: 5 },
  { id: "t13", merchant: "Target", category: "Shopping", amount: -41.6, daysAgo: 6 },
  { id: "t14", merchant: "Rent", category: "Bills", amount: -2150, daysAgo: 7 },
];

export const subscriptions = [
  { id: "s1", name: "Netflix", amount: 17.99, previous: 15.99, cadence: "Monthly", next: "Dec 19" },
  { id: "s2", name: "Spotify", amount: 11.99, previous: 11.99, cadence: "Monthly", next: "Dec 22" },
  { id: "s3", name: "iCloud+", amount: 2.99, previous: 2.99, cadence: "Monthly", next: "Dec 28" },
  { id: "s4", name: "Gym membership", amount: 44, previous: 44, cadence: "Monthly", next: "Dec 26" },
];

export const categories = [
  "Groceries",
  "Dining",
  "Bills",
  "Transport",
  "Shopping",
  "Fun",
  "Subscriptions",
  "Health",
  "Income",
  "Transfer",
  "Credit card payment",
];

export const categoryTint = {
  Groceries: "#DFE5D8",
  Dining: "#F0DCCB",
  Bills: "#E4DCD1",
  Transport: "#DDE2E6",
  Shopping: "#EBD9DA",
  Fun: "#E4DEEA",
  Subscriptions: "#E8E0CF",
  Health: "#DBE4DF",
  Income: "#D9E3D8",
  Transfer: "#E7DEE6",
  "Credit card payment": "#E7DEE6",
};

const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function dayLabel(daysAgo) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return `${WEEKDAY[d.getDay()]}, ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

export function groupByDay(items) {
  const order = [];
  const map = new Map();
  [...items]
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .forEach((t) => {
      if (!map.has(t.daysAgo)) {
        map.set(t.daysAgo, []);
        order.push(t.daysAgo);
      }
      map.get(t.daysAgo).push(t);
    });
  return order.map((daysAgo) => ({ daysAgo, label: dayLabel(daysAgo), items: map.get(daysAgo) }));
}