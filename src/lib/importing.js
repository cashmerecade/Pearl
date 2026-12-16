// Pure helpers for turning raw statement rows into Pearl transactions.
export const TRANSFER_CATEGORY = "Transfer";
export const CARD_PAYMENT_CATEGORY = "Credit card payment";
export const UNCATEGORIZED = "Uncategorized";

const CARD_PAYMENT = /payment.*(thank|receiv)|autopay|auto pay|card payment|payment to card|online payment|epay|e-pay/i;
const TRANSFER = /transfer|xfer|to savings|from savings|internal|venmo.*cash out|zelle.*(to|from) self/i;
const INCOME = /payroll|direct dep|paycheck|salary|interest paid|refund|reimburs/i;

const KEYWORDS = [
  [/whole foods|trader joe|safeway|kroger|aldi|costco|market|grocer|sprouts/i, "Groceries"],
  [/starbucks|blue bottle|coffee|sweetgreen|chipotle|restaurant|cafe|doordash|grubhub|uber eats|bar\b|pizza/i, "Dining"],
  [/uber|lyft|shell|chevron|exxon|gas|fuel|parking|transit|metro|mta/i, "Transport"],
  [/amazon|target|walmart|shop|store|etsy|ikea|nike|alo\b|sephora/i, "Shopping"],
  [/netflix|spotify|icloud|hulu|disney|subscription|adobe|youtube|audible|notion/i, "Subscriptions"],
  [/rent|mortgage|electric|water|internet|comcast|verizon|at&t|t-mobile|utility|insurance|gym|equinox/i, "Bills"],
  [/pharmacy|cvs|walgreens|clinic|dental|doctor|health|therapy/i, "Health"],
  [/cinema|theater|steam|playstation|concert|ticketmaster|museum/i, "Fun"],
];

export function normalizeMerchant(merchant) {
  return String(merchant || "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

export function cleanMerchant(description) {
  const raw = String(description || "").trim();
  const trimmed = raw
    .replace(/\s+/g, " ")
    .replace(/\b(pos|debit|credit|purchase|payment|ach|card)\b\s*/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  const cleaned = trimmed || raw || "Unknown";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function parseAmount(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const raw = String(value || "").trim();
  if (!raw) return 0;
  const negative = /^\(.*\)$/.test(raw) || raw.startsWith("-");
  const digits = raw.replace(/[^0-9.]/g, "");
  const amount = Number.parseFloat(digits);
  if (!Number.isFinite(amount)) return 0;
  return negative ? -amount : amount;
}

export function parseDateToIso(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const slash = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (slash) {
    const year = slash[3].length === 2 ? `20${slash[3]}` : slash[3];
    return `${year}-${slash[1].padStart(2, "0")}-${slash[2].padStart(2, "0")}`;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(
    parsed.getDate(),
  ).padStart(2, "0")}`;
}

export function transferKind(description) {
  if (CARD_PAYMENT.test(description)) return "card_payment";
  if (TRANSFER.test(description)) return "transfer";
  return null;
}

export function keywordCategory(description) {
  if (INCOME.test(description)) return "Income";
  const hit = KEYWORDS.find(([pattern]) => pattern.test(description));
  return hit ? hit[1] : null;
}

export function externalId(date, amount, description) {
  return `${date}|${Number(amount).toFixed(2)}|${normalizeMerchant(description).slice(0, 32)}`;
}