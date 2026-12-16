import { isoDate } from "@/lib/finance";
import { normalizeMerchant } from "@/lib/importing";

// How far back Pearl looks for repeating charges.
const WINDOW_DAYS = 400;
const CACHE_MS = 60_000;
const cache = new Map();

const dayMs = 86400000;
const round = (n) => Math.round(n * 100) / 100;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function cadenceFor(gap) {
  if (gap >= 5 && gap <= 9) return "weekly";
  if (gap >= 24 && gap <= 38) return "monthly";
  if (gap >= 330 && gap <= 400) return "yearly";
  return null;
}

export const monthlyOf = (sub) => {
  if (sub.cadence === "weekly") return round((sub.amount * 52) / 12);
  if (sub.cadence === "yearly") return round(sub.amount / 12);
  return round(sub.amount);
};

function addDays(iso, days) {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + Math.round(days));
  return isoDate(date);
}

const SUBSCRIPTION_HINT =
  /netflix|spotify|hulu|disney|apple|icloud|adobe|youtube|audible|notion|subscription|prime|dropbox|openai|chatgpt|membership|gym|planet fitness|equinox/i;

/**
 * Groups a user's spending into repeating charges: same merchant, steady
 * spacing, steady amount. A jump in the newest charge becomes `increase`.
 * A merchant that is clearly a subscription but only appears once is still
 * tracked, so its next charge is watched for a price change.
 */
export function detectSubscriptions(transactions) {
  const groups = new Map();
  for (const tx of transactions) {
    if (!(tx.amount < 0) || tx.is_transfer || tx.is_card_payment) continue;
    const key = normalizeMerchant(tx.merchant);
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(tx);
  }

  const found = [];
  for (const [key, list] of groups) {
    const charges = [...list].sort((a, b) => (a.date < b.date ? -1 : 1));
    const latest = charges[charges.length - 1];
    const amounts = charges.map((tx) => Math.abs(tx.amount));
    const typical = median(amounts);
    if (typical < 1) continue;

    if (charges.length === 1) {
      const hinted = /subscript/i.test(latest.category || "") || SUBSCRIPTION_HINT.test(latest.merchant || "");
      if (!hinted) continue;
      found.push({
        name: latest.merchant,
        merchant_key: key,
        amount: round(amounts[0]),
        previous_amount: round(amounts[0]),
        increase: 0,
        cadence: "monthly",
        last_date: latest.date,
        next_date: addDays(latest.date, 30),
        account_id: latest.account_id || null,
        category: latest.category || null,
        charges: 1,
      });
      continue;
    }

    const gaps = [];
    for (let i = 1; i < charges.length; i += 1) {
      gaps.push((new Date(`${charges[i].date}T12:00:00`) - new Date(`${charges[i - 1].date}T12:00:00`)) / dayMs);
    }
    const gap = median(gaps);
    const cadence = cadenceFor(gap);
    if (!cadence) continue;

    const steady = gaps.filter((g) => Math.abs(g - gap) <= Math.max(gap * 0.4, 2)).length;
    if (steady / gaps.length < 0.6) continue;
    if (amounts.some((amount) => Math.abs(amount - typical) > typical * 0.5)) continue;

    const prior = amounts.slice(0, -1).slice(-3);
    const priorAverage = prior.reduce((total, value) => total + value, 0) / prior.length;
    const amount = round(amounts[amounts.length - 1]);
    const previous = round(priorAverage);
    const raised = amount - previous > Math.max(0.5, previous * 0.02) ? round(amount - previous) : 0;

    found.push({
      name: latest.merchant,
      merchant_key: key,
      amount,
      previous_amount: previous,
      increase: raised,
      cadence,
      last_date: latest.date,
      next_date: addDays(latest.date, gap),
      account_id: latest.account_id || null,
      category: latest.category || null,
      charges: charges.length,
    });
  }

  return found.sort((a, b) => monthlyOf(b) - monthlyOf(a)).slice(0, 40);
}

async function scan(base, userId) {
  const since = isoDate(new Date(Date.now() - WINDOW_DAYS * dayMs));
  const page = await base.entities.Transaction.filter(
    { date: { $gte: since } },
    { sort: "-date", limit: 1500 },
  );
  const detected = detectSubscriptions(page.items);
  const existing = await base.entities.Subscription.list("-created_date", 100);
  const byKey = new Map(existing.map((row) => [row.merchant_key, row]));

  const creates = [];
  const updates = [];

  for (const sub of detected) {
    const record = byKey.get(sub.merchant_key);
    byKey.delete(sub.merchant_key);
    if (!record) {
      creates.push({ ...sub, status: "active" });
      continue;
    }
    const changed =
      record.amount !== sub.amount ||
      record.cadence !== sub.cadence ||
      record.next_date !== sub.next_date ||
      (record.increase || 0) !== sub.increase ||
      record.status === "ended";
    if (!changed) continue;
    updates.push({
      id: record.id,
      ...sub,
      status: record.status === "ignored" ? "ignored" : "active",
    });
  }

  for (const gone of byKey.values()) {
    if (gone.status === "active") updates.push({ id: gone.id, status: "ended" });
  }

  if (creates.length) await base.entities.Subscription.bulkCreate(creates);
  if (updates.length) await base.entities.Subscription.bulkUpdate(updates);
  if (!creates.length && !updates.length) return existing.filter((row) => row.status !== "ended");

  const rows = await base.entities.Subscription.list("-created_date", 100);
  return rows.filter((row) => row.status !== "ended");
}

/** Detected subscriptions, refreshed at most once a minute per user. */
export async function syncSubscriptions(base, userId) {
  const hit = cache.get(userId);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.rows;
  const rows = await scan(base, userId);
  cache.set(userId, { at: Date.now(), rows });
  return rows;
}

export function clearSubscriptionCache(userId) {
  cache.delete(userId);
}

export function summarize(rows) {
  const items = rows
    .map((row) => ({ ...row, monthly: monthlyOf(row) }))
    .sort((a, b) => b.monthly - a.monthly);
  const active = items.filter((row) => row.status === "active");
  const increases = active.filter((row) => (row.increase || 0) > 0);
  const monthly = round(active.reduce((total, row) => total + row.monthly, 0));
  const next = [...active].sort((a, b) => String(a.next_date).localeCompare(String(b.next_date)))[0] || null;
  return {
    items,
    count: active.length,
    monthly,
    yearly: round(monthly * 12),
    increases,
    next: next ? { name: next.name, date: next.next_date } : null,
  };
}