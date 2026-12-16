import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { isoDate } from "@/lib/finance";
import {
  CARD_PAYMENT_CATEGORY,
  TRANSFER_CATEGORY,
  UNCATEGORIZED,
  cleanMerchant,
  externalId,
  keywordCategory,
  normalizeMerchant,
  parseAmount,
  parseDateToIso,
  transferKind,
} from "@/lib/importing";
import { ensureSnapshot } from "@/lib/progress.server";
import { transactions as sampleTransactions } from "@/lib/sampleData";

const DEFAULT_CATEGORIES = [
  { name: "Bills", limit: 2400, kind: "spending", sort_order: 1 },
  { name: "Groceries", limit: 500, kind: "spending", sort_order: 2 },
  { name: "Dining", limit: 300, kind: "spending", sort_order: 3 },
  { name: "Transport", limit: 220, kind: "spending", sort_order: 4 },
  { name: "Shopping", limit: 350, kind: "spending", sort_order: 5 },
  { name: "Subscriptions", limit: 60, kind: "spending", sort_order: 6 },
  { name: "Health", limit: 120, kind: "spending", sort_order: 7 },
  { name: "Fun", limit: 200, kind: "spending", sort_order: 8 },
  { name: "Income", limit: 0, kind: "income", sort_order: 9 },
  { name: TRANSFER_CATEGORY, limit: 0, kind: "transfer", sort_order: 10 },
  { name: CARD_PAYMENT_CATEGORY, limit: 0, kind: "card_payment", sort_order: 11 },
  { name: UNCATEGORIZED, limit: 0, kind: "spending", sort_order: 12 },
];

async function ensureDefaultCategories(base) {
  const existing = await base.entities.Category.list("-created_date", 100);
  if (existing.length) return existing;
  return base.entities.Category.bulkCreate(DEFAULT_CATEGORIES);
}

export const importStatement = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      file_uri: z.string().min(3),
      filename: z.string().min(1).max(200),
      account_id: z.string().min(1),
      file_type: z.string().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    await base.entities.Account.get(data.account_id);

    let extraction;
    try {
      extraction = await base.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
        file_url: data.file_uri,
        json_schema: {
          type: "object",
          properties: {
            transactions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  date: { type: "string", description: "transaction date as YYYY-MM-DD" },
                  description: { type: "string" },
                  amount: {
                    type: "number",
                    description: "negative when money leaves the account, positive when money comes in",
                  },
                },
                required: ["date", "description", "amount"],
              },
            },
          },
          required: ["transactions"],
        },
      });
    } catch (error) {
      extraction = { status: "error", details: error?.message };
    }

    const rawRows = Array.isArray(extraction?.output)
      ? extraction.output
      : extraction?.output?.transactions || [];

    if (extraction?.status !== "success" || !rawRows.length) {
      await base.entities.StatementUpload.create({
        filename: data.filename,
        file_uri: data.file_uri,
        file_type: data.file_type || "csv",
        account_id: data.account_id,
        status: "failed",
        imported: 0,
        duplicates: 0,
        needs_review: 0,
        note: String(extraction?.details || "No transactions found in that file").slice(0, 240),
      });
      return {
        ok: false,
        message: "Pearl couldn't read that file. A CSV with date, description and amount columns works best.",
      };
    }

    const [existingPage, rules, knownPage, categories] = await Promise.all([
      base.entities.Transaction.filter({ account_id: data.account_id }, { limit: 1000 }),
      base.entities.CategoryRule.list("-created_date", 200),
      base.entities.Transaction.list("-date", 500),
      ensureDefaultCategories(base),
    ]);

    const seen = new Set(existingPage.items.map((t) => t.external_id).filter(Boolean));
    const memory = {};
    knownPage.forEach((t) => {
      const pattern = normalizeMerchant(t.merchant);
      if (pattern && t.category && t.category !== UNCATEGORIZED) memory[pattern] = t.category;
    });
    const known = new Set(categories.map((c) => c.name));

    const prepared = [];
    let duplicates = 0;
    let flagged = 0;

    rawRows.forEach((row) => {
      const date = parseDateToIso(row.date);
      const amount = parseAmount(row.amount);
      if (!date || !amount) return;
      const description = String(row.description || "").trim();
      const merchant = cleanMerchant(description);
      const id = externalId(date, amount, description || merchant);
      if (seen.has(id)) {
        duplicates += 1;
        return;
      }
      seen.add(id);

      const kind = transferKind(description);
      let category = null;
      let isTransfer = false;
      let isCardPayment = false;

      if (kind === "card_payment") {
        category = CARD_PAYMENT_CATEGORY;
        isCardPayment = true;
      } else if (kind === "transfer") {
        category = TRANSFER_CATEGORY;
        isTransfer = true;
      } else {
        const pattern = normalizeMerchant(description);
        const rule = rules.find((r) => r.pattern && pattern.includes(r.pattern) && known.has(r.category));
        category =
          (rule ? rule.category : null) ||
          keywordCategory(description) ||
          memory[pattern] ||
          (amount > 0 ? "Income" : null);
      }

      const needsReview = !category;
      if (needsReview) flagged += 1;

      prepared.push({
        merchant,
        description,
        amount,
        date,
        month: date.slice(0, 7),
        category: category || UNCATEGORIZED,
        account_id: data.account_id,
        source: data.file_type === "pdf" ? "pdf" : "csv",
        external_id: id,
        needs_review: needsReview,
        reviewed: false,
        is_transfer: isTransfer,
        is_card_payment: isCardPayment,
      });
    });

    for (let i = 0; i < prepared.length; i += 200) {
      await base.entities.Transaction.bulkCreate(prepared.slice(i, i + 200));
    }

    await base.entities.StatementUpload.create({
      filename: data.filename,
      file_uri: data.file_uri,
      file_type: data.file_type || "csv",
      account_id: data.account_id,
      status: "done",
      imported: prepared.length,
      duplicates,
      needs_review: flagged,
      note: `${prepared.length} added · ${duplicates} already there`,
    });

    return { ok: true, imported: prepared.length, duplicates, needs_review: flagged };
  });

export const listUploads = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) =>
    context.getBase44().entities.StatementUpload.list("-created_date", 8),
  );

export const getRecurring = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const since = new Date();
    since.setDate(since.getDate() - 130);
    const page = await base.entities.Transaction.filter(
      { date: { $gte: isoDate(since) } },
      { sort: "-date", limit: 500 },
    );
    const groups = {};
    page.items
      .filter((t) => t.amount < 0 && !t.is_transfer && !t.is_card_payment)
      .forEach((t) => {
        const key = normalizeMerchant(t.merchant);
        if (!key) return;
        groups[key] = groups[key] || [];
        groups[key].push(t);
      });

    return Object.values(groups)
      .filter((list) => list.length >= 2)
      .map((list) => {
        const sorted = [...list].sort((a, b) => (a.date < b.date ? 1 : -1));
        const latest = sorted[0];
        const previous = sorted[1];
        const gap = (new Date(latest.date) - new Date(previous.date)) / 86400000;
        return { latest, previous, gap };
      })
      .filter(({ gap }) => gap >= 20 && gap <= 40)
      .map(({ latest, previous }) => ({
        id: latest.id,
        name: latest.merchant,
        amount: Math.abs(latest.amount),
        previous: Math.abs(previous.amount),
        next: latest.date,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 12);
  });

export const exportData = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const [accounts, transactions, bills] = await Promise.all([
      base.entities.Account.list("-created_date", 100),
      base.entities.Transaction.list("-date", 2000),
      base.entities.Bill.list("-created_date", 200),
    ]);
    const names = {};
    accounts.forEach((a) => {
      names[a.id] = a.name;
    });
    const rows = [["date", "merchant", "category", "amount", "account", "source"]];
    transactions.forEach((t) =>
      rows.push([t.date, t.merchant, t.category, t.amount, names[t.account_id] || "", t.source || ""]),
    );
    rows.push([]);
    rows.push(["account", "type", "balance"]);
    accounts.forEach((a) => rows.push([a.name, a.type, a.balance]));
    rows.push([]);
    rows.push(["bill", "amount", "due", "paid"]);
    bills.forEach((b) => rows.push([b.name, b.amount, b.due_date, b.paid ? "yes" : "no"]));

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    return { csv, filename: `pearl-export-${isoDate(new Date())}.csv` };
  });

export const deleteAllData = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    await Promise.all([
      base.entities.Transaction.deleteMany({}),
      base.entities.Account.deleteMany({}),
      base.entities.Category.deleteMany({}),
      base.entities.Bill.deleteMany({}),
      base.entities.Goal.deleteMany({}),
      base.entities.CategoryRule.deleteMany({}),
      base.entities.StatementUpload.deleteMany({}),
      base.entities.Snapshot.deleteMany({}),
      base.entities.FriendShare.deleteMany({}),
    ]);
    return { ok: true };
  });

export const loadSampleData = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const existing = await base.entities.Account.list("-created_date", 1);
    if (existing.length) return { ok: false, message: "You already have accounts in Pearl." };

    const accountSeed = [
      { name: "Everyday checking", type: "checking", balance: 4820.55, institution: "Chase", note: "•• 2214" },
      { name: "High-yield savings", type: "savings", balance: 6200, institution: "Ally", note: "4.2% APY" },
      {
        name: "Sapphire card",
        type: "credit_card",
        balance: 2100,
        institution: "Chase",
        note: "Due on the 24th",
        apr: 22.9,
        min_payment: 65,
        original_balance: 3200,
      },
      {
        name: "Brokerage",
        type: "brokerage",
        balance: 12400,
        institution: "Fidelity",
        contributed_amount: 10000,
      },
      {
        name: "401(k)",
        type: "retirement",
        balance: 16000,
        institution: "Vanguard",
        contributed_amount: 11600,
      },
      {
        name: "Auto loan",
        type: "loan",
        balance: 5600,
        institution: "Capital One",
        apr: 6.4,
        min_payment: 210,
        original_balance: 9000,
      },
      {
        name: "Student loan",
        type: "loan",
        balance: 1600,
        institution: "Nelnet",
        apr: 4.8,
        min_payment: 45,
        original_balance: 2800,
      },
    ];

    const accounts = await base.entities.Account.bulkCreate(accountSeed);
    const checking = accounts.find((a) => a.name === "Everyday checking");
    const card = accounts.find((a) => a.name === "Sapphire card");

    await ensureDefaultCategories(base);

    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const txs = sampleTransactions.map((t) => {
      const d = new Date(today);
      d.setDate(d.getDate() - t.daysAgo);
      const date = isoDate(d);
      const isTransfer = t.category === "Transfer";
      const isCardPayment = t.category === "Credit card payment";
      return {
        merchant: t.merchant,
        description: t.merchant,
        amount: t.amount,
        date,
        month: date.slice(0, 7),
        category: t.category,
        account_id: t.category === "Shopping" ? card.id : checking.id,
        source: "csv",
        external_id: externalId(date, t.amount, t.merchant),
        needs_review: t.merchant === "Whole Foods",
        reviewed: false,
        is_transfer: isTransfer,
        is_card_payment: isCardPayment,
      };
    });
    await base.entities.Transaction.bulkCreate(txs);

    const billDays = [3, 5, 7, 11];
    const billSeed = [
      { name: "Rent", amount: 2150 },
      { name: "Electric", amount: 86.4 },
      { name: "Internet", amount: 70 },
      { name: "Gym membership", amount: 44 },
    ].map((bill, index) => {
      const d = new Date(today);
      d.setDate(d.getDate() + billDays[index]);
      return { ...bill, due_date: isoDate(d), paid: false, recurrence: "monthly" };
    });
    await base.entities.Bill.bulkCreate(billSeed);

    await base.entities.Goal.create({
      name: "Emergency fund",
      type: "emergency",
      target_amount: 12000,
      monthly_contribution: 250,
    });

    await ensureSnapshot(base, accounts);
    return { ok: true };
  });