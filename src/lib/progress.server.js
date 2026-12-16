import { dedupeInMemory } from "@/lib/accounts.server";
import {
  addMonths,
  daysLeftInMonth,
  incomeTotal,
  isLiability,
  isoDate,
  lastMonths,
  monthKey,
  monthLabel,
  monthsToTarget,
  netWorthOf,
  savedTotal,
  shortMonthIso,
  shortMonthKey,
  simulatePayoff,
  spendingTotal,
  sum,
} from "@/lib/finance";

const spendCategory = (t) => t.amount < 0 && !t.is_transfer && !t.is_card_payment;

export async function ensureSnapshot(base, accounts) {
  const today = isoDate(new Date());
  const existing = await base.entities.Snapshot.filter({ date: today }, { limit: 1 });
  const snapshot = {
    date: today,
    net_worth: netWorthOf(accounts),
    savings: sum(accounts.filter((a) => a.type === "savings"), (a) => Math.abs(a.balance || 0)),
    investments: sum(
      accounts.filter((a) => a.type === "brokerage" || a.type === "retirement"),
      (a) => Math.abs(a.balance || 0),
    ),
    debt: sum(accounts.filter((a) => isLiability(a.type)), (a) => Math.abs(a.balance || 0)),
  };
  if (!existing.items.length) {
    await base.entities.Snapshot.create(snapshot);
    return;
  }
  const current = existing.items[0];
  const unchanged =
    current.net_worth === snapshot.net_worth &&
    current.savings === snapshot.savings &&
    current.investments === snapshot.investments &&
    current.debt === snapshot.debt;
  if (!unchanged) await base.entities.Snapshot.update(current.id, snapshot);
}

/**
 * Walks the current balances backwards through real transactions, so the
 * net-worth and debt charts have a point for every month instead of waiting
 * for snapshots to accumulate.
 */
function monthlyHistory(transactions, accounts) {
  if (!transactions.length) return null;
  const months = lastMonths(6);
  const typeById = new Map(accounts.map((account) => [account.id, account.type]));
  const flow = {};
  const charges = {};
  const payments = {};
  months.forEach((key) => {
    flow[key] = 0;
    charges[key] = 0;
    payments[key] = 0;
  });

  for (const tx of transactions) {
    if (flow[tx.month] === undefined) continue;
    if (tx.is_card_payment) {
      payments[tx.month] += Math.abs(tx.amount || 0);
      continue;
    }
    if (tx.is_transfer) continue;
    if (isLiability(typeById.get(tx.account_id) || "") && tx.amount < 0) {
      charges[tx.month] += Math.abs(tx.amount);
    }
    flow[tx.month] += tx.amount || 0;
  }

  const netWorth = netWorthOf(accounts);
  const debtNow = sum(accounts.filter((a) => isLiability(a.type)), (a) => Math.abs(a.balance || 0));
  const netWorthSeries = [];
  const debtSeries = [];
  let after = 0;
  let debtAfter = 0;

  for (let i = months.length - 1; i >= 0; i -= 1) {
    netWorthSeries[i] = { m: shortMonthKey(months[i]), v: Math.round(netWorth - after) };
    debtSeries[i] = { m: shortMonthKey(months[i]), v: Math.max(Math.round(debtNow + debtAfter), 0) };
    after += flow[months[i]];
    debtAfter += charges[months[i]] - payments[months[i]];
  }

  return { netWorth: netWorthSeries, debt: debtSeries };
}

export async function buildProgress(base) {
  const month = monthKey(new Date());
  const months = lastMonths(6);
  const [allAccounts, categories, goalList, recent] = await Promise.all([
    base.entities.Account.list("-created_date", 100),
    base.entities.Category.list("-created_date", 100),
    base.entities.Goal.list("-created_date", 1),
    base.entities.Transaction.filter({ month: { $in: months } }, { sort: "-date", limit: 2000 }),
  ]);

  const accounts = dedupeInMemory(allAccounts);
  await ensureSnapshot(base, accounts);
  const snapshots = await base.entities.Snapshot.list("-date", 12);

  const txs = recent.items.filter((tx) => tx.month === month);
  const byCategory = {};
  txs.filter(spendCategory).forEach((t) => {
    const key = t.category || "Uncategorized";
    byCategory[key] = (byCategory[key] || 0) + Math.abs(t.amount);
  });

  const spendingCats = categories
    .filter((c) => (c.kind || "spending") === "spending")
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const limit = sum(spendingCats, (c) => c.limit || 0);
  const spent = spendingTotal(txs);
  const rows = spendingCats.map((c) => ({
    id: c.id,
    name: c.name,
    spent: Math.round(byCategory[c.name] || 0),
    limit: c.limit || 0,
  }));
  if (byCategory.Uncategorized) {
    rows.push({ id: "uncategorized", name: "Uncategorized", spent: Math.round(byCategory.Uncategorized), limit: 0 });
  }

  const goal = goalList[0] || null;
  const savings = sum(accounts.filter((a) => a.type === "savings"), (a) => Math.abs(a.balance || 0));
  const target = goal?.target_amount || 0;
  const monthly = goal?.monthly_contribution || 0;
  const monthsLeft = monthsToTarget(Math.max(target - savings, 0), monthly);

  const debts = accounts
    .filter((a) => isLiability(a.type) && Math.abs(a.balance || 0) > 0)
    .map((a) => ({
      id: a.id,
      name: a.name,
      balance: Math.abs(a.balance || 0),
      apr: a.apr || 0,
      min_payment: a.min_payment || 0,
    }));
  const debtTotal = sum(debts, (d) => d.balance);
  const original = Math.max(
    sum(accounts.filter((a) => isLiability(a.type)), (a) => a.original_balance || Math.abs(a.balance || 0)),
    debtTotal,
  );

  const invAccounts = accounts.filter((a) => a.type === "brokerage" || a.type === "retirement");
  const value = sum(invAccounts, (a) => Math.abs(a.balance || 0));
  const contributed = sum(invAccounts, (a) => a.contributed_amount || 0);

  const unique = [...new Map(snapshots.map((s) => [s.date, s])).values()];
  const ordered = unique.sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-7);
  const series = (pick) => ordered.map((s) => ({ m: shortMonthIso(s.date), v: Math.round(pick(s)) }));
  const flows = monthlyHistory(recent.items, accounts);

  return {
    hasAccounts: accounts.length > 0,
    accounts,
    categories: categories.map((c) => c.name),
    month: {
      key: month,
      label: monthLabel(month),
      budget: limit,
      spent,
      left: limit - spent,
      income: incomeTotal(txs),
      saved: savedTotal(txs),
      daysLeft: daysLeftInMonth(),
    },
    budgets: { spent, limit, categories: rows },
    emergency: { saved: savings, target, monthly, monthsLeft, finish: monthsLeft ? addMonths(monthsLeft) : null },
    debt: {
      total: debtTotal,
      original,
      paid: Math.max(original - debtTotal, 0),
      minimum: sum(debts, (d) => d.min_payment),
      debts,
      avalanche: simulatePayoff(debts, 100, "avalanche"),
      snowball: simulatePayoff(debts, 100, "snowball"),
    },
    investments: {
      value,
      contributed,
      gained: value - contributed,
      holdings: invAccounts.map((a) => ({ id: a.id, name: a.name, value: Math.abs(a.balance || 0) })),
    },
    history: {
      netWorth: flows?.netWorth?.length ? flows.netWorth : series((s) => s.net_worth),
      debt: flows?.debt?.length ? flows.debt : series((s) => s.debt),
      savings: series((s) => s.savings),
      investments: series((s) => s.investments),
    },
    snapshotCount: ordered.length,
  };
}

export async function budgetHistory(base, months) {
  const page = await base.entities.Transaction.filter({ month: { $in: months } }, { limit: 2000 });
  const totals = {};
  months.forEach((m) => {
    totals[m] = 0;
  });
  page.items.filter(spendCategory).forEach((t) => {
    if (totals[t.month] !== undefined) totals[t.month] += Math.abs(t.amount);
  });
  return months.map((m) => ({ m: shortMonthKey(m), v: Math.round(totals[m]) }));
}