import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { isoDate, lastMonths, netWorthOf } from "@/lib/finance";
import { occursOn } from "@/lib/calendar";
import { normalizeMerchant } from "@/lib/importing";
import { budgetHistory, buildProgress } from "@/lib/progress.server";
import { dedupeAccounts, dedupeInMemory } from "@/lib/accounts.server";
import { summarize, syncSubscriptions } from "@/lib/subscriptions.server";

const ACCOUNT_TYPES = ["checking", "savings", "credit_card", "brokerage", "retirement", "loan"];

const accountInput = z.object({
  name: z.string().min(1).max(80),
  type: z.enum(ACCOUNT_TYPES),
  balance: z.number().optional(),
  institution: z.string().max(80).optional(),
  note: z.string().max(120).optional(),
  apr: z.number().optional(),
  min_payment: z.number().optional(),
  original_balance: z.number().optional(),
  contributed_amount: z.number().optional(),
});

/* ---------- home & progress ---------- */

export const getHomeData = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const progress = await buildProgress(base);
    const today = isoDate(new Date());
    const [bills, review, reviewCount, reminders] = await Promise.all([
      base.entities.Bill.filter({ paid: false }, { sort: "due_date", limit: 20 }),
      base.entities.Transaction.filter({ needs_review: true, reviewed: false }, { sort: "-date", limit: 4 }),
      base.entities.Transaction.count({ needs_review: true, reviewed: false }),
      base.entities.Reminder.filter({ active: true }, { limit: 100 }),
    ]);

    const health = reminders.items.filter((reminder) => reminder.kind === "health");
    const dueToday = health.filter((reminder) => occursOn(reminder, today));
    const weekStart = isoDate(new Date(Date.now() - 6 * 86400000));
    const checkins = health.filter((reminder) => reminder.last_done && reminder.last_done >= weekStart).length;
    const dining = progress.budgets.categories.find((row) =>
      /dining|restaurant|food|eat|coffee/i.test(row.name || ""),
    );

    let insight = "";
    if (checkins && dining?.limit) {
      insight = `${checkins} habit check-in${checkins === 1 ? "" : "s"} this week · ${dining.name} is ${Math.round(
        (dining.spent / dining.limit) * 100,
      )}% of its limit`;
    } else if (checkins) {
      insight = `${checkins} habit check-in${checkins === 1 ? "" : "s"} this week — keep the streak going`;
    } else if (dueToday.length) {
      insight = "A small habit a day keeps the month calm.";
    }

    const subscriptions = summarize(await syncSubscriptions(base, context.user.id));

    return {
      ...progress,
      bills: bills.items,
      review: review.items,
      reviewCount,
      habits: { done: dueToday.filter((reminder) => reminder.last_done === today).length, total: dueToday.length },
      insight,
      subscriptions: {
        monthly: subscriptions.monthly,
        count: subscriptions.count,
        increases: subscriptions.increases.slice(0, 3),
      },
    };
  });

export const getProgressData = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const user = context.user;
    const [progress, friendships, shares, cheers] = await Promise.all([
      buildProgress(base),
      base.entities.Friendship.list("-created_date", 100),
      base.entities.FriendShare.filter({ viewer_email: user.email }, { limit: 20 }),
      base.entities.Cheer.filter({ to_email: user.email }, { sort: "-created_date", limit: 3 }),
    ]);
    const accepted = friendships.filter((f) => f.created_by_id === user.id && f.status === "accepted");
    return {
      ...progress,
      friendsGoals: accepted.map((friend) => {
        const share = shares.items.find(
          (row) => (row.owner_email || "").toLowerCase() === (friend.friend_email || "").toLowerCase(),
        );
        return {
          id: friend.id,
          name: friend.friend_name || friend.friend_email,
          sharing: Boolean(share),
          shareId: share?.id || null,
          budget: share?.budget_percent || 0,
          emergency: share?.emergency_percent || 0,
          debt: share?.debt_percent || 0,
          investments: share?.investments_percent || 0,
        };
      }),
      cheers: cheers.items.map((cheer) => ({ id: cheer.id, from: cheer.from_name || "A friend" })),
    };
  });

export const getProgressDetail = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ area: z.string() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const progress = await buildProgress(base);
    if (data.area === "budgets") {
      return { progress, history: await budgetHistory(base, lastMonths(6)) };
    }
    const key = data.area === "emergency" ? "savings" : data.area === "debt" ? "debt" : "investments";
    return { progress, history: progress.history[key] };
  });

/* ---------- accounts ---------- */

export const listAccounts = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const accounts = dedupeInMemory(await base.entities.Account.list("-created_date", 100));
    return { accounts, netWorth: netWorthOf(accounts) };
  });

export const createAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(accountInput)
  .handler(async ({ data, context }) =>
    context.getBase44().entities.Account.create({ balance: 0, ...data }),
  );

export const updateAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(accountInput.partial().extend({ id: z.string() }))
  .handler(async ({ data: { id, ...patch }, context }) =>
    context.getBase44().entities.Account.update(id, patch),
  );

export const deleteAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    await base.entities.Transaction.deleteMany({ account_id: data.id });
    await base.entities.Account.delete(data.id);
    return { ok: true };
  });

export const getAccountsView = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const accounts = await dedupeAccounts(base);
    const progress = await buildProgress(base);
    const history = progress.history.netWorth;
    const previous = history.length > 1 ? history[history.length - 2].v : null;
    return {
      netWorth: netWorthOf(accounts),
      change: previous === null ? 0 : history[history.length - 1].v - previous,
      history,
      accounts,
    };
  });

/* ---------- transactions ---------- */

export const listTransactions = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z.object({
      search: z.string().optional(),
      category: z.string().optional(),
      reviewOnly: z.boolean().optional(),
      offset: z.number().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const query = {};
    if (data.category && data.category !== "All") query.category = data.category;
    if (data.reviewOnly) {
      query.needs_review = true;
      query.reviewed = false;
    }
    const [page, categories, accounts] = await Promise.all([
      base.entities.Transaction.filter(query, { sort: "-date", limit: 500 }),
      base.entities.Category.list("-created_date", 100),
      base.entities.Account.list("-created_date", 100),
    ]);
    let items = page.items;
    const search = (data.search || "").trim().toLowerCase();
    if (search) {
      items = items.filter(
        (t) =>
          (t.merchant || "").toLowerCase().includes(search) || (t.category || "").toLowerCase().includes(search),
      );
    }
    const offset = data.offset || 0;
    return {
      items: items.slice(offset, offset + 60),
      total: items.length,
      has_more: items.length > offset + 60,
      categories,
      accounts,
    };
  });

export const setTransactionCategory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), category: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const tx = await base.entities.Transaction.get(data.id);
    await base.entities.Transaction.update(data.id, {
      category: data.category,
      needs_review: false,
      reviewed: true,
    });

    const pattern = normalizeMerchant(tx.merchant);
    if (pattern) {
      const existing = await base.entities.CategoryRule.filter({ pattern }, { limit: 1 });
      if (existing.items.length) {
        await base.entities.CategoryRule.update(existing.items[0].id, {
          category: data.category,
          hits: (existing.items[0].hits || 0) + 1,
        });
      } else {
        await base.entities.CategoryRule.create({ pattern, category: data.category, hits: 1 });
      }
      const pending = await base.entities.Transaction.filter(
        { needs_review: true, reviewed: false },
        { limit: 200 },
      );
      const siblings = pending.items.filter(
        (t) => t.id !== data.id && normalizeMerchant(t.merchant) === pattern,
      );
      if (siblings.length) {
        await base.entities.Transaction.bulkUpdate(
          siblings.map((t) => ({ id: t.id, category: data.category, needs_review: false })),
        );
      }
    }
    return { ok: true };
  });

export const reviewTransaction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), category: z.string().optional() }))
  .handler(async ({ data, context }) =>
    context.getBase44().entities.Transaction.update(data.id, {
      needs_review: false,
      reviewed: true,
      ...(data.category ? { category: data.category } : {}),
    }),
  );

export const deleteTransaction = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Transaction.delete(data.id);
    return { ok: true };
  });

/* ---------- categories ---------- */

export const listCategories = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) =>
    context.getBase44().entities.Category.list("-created_date", 100),
  );

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().min(1).max(40),
      limit: z.number().optional(),
      kind: z.enum(["spending", "income", "transfer", "card_payment"]).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const payload = { name: data.name, limit: data.limit || 0, kind: data.kind || "spending" };
    if (data.id) return base.entities.Category.update(data.id, payload);
    return base.entities.Category.create(payload);
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Category.delete(data.id);
    return { ok: true };
  });

/* ---------- bills & goal ---------- */

export const createBill = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      name: z.string().min(1).max(60),
      amount: z.number(),
      due_date: z.string().min(8),
      recurrence: z.string().optional(),
    }),
  )
  .handler(async ({ data, context }) =>
    context.getBase44().entities.Bill.create({ ...data, paid: false }),
  );

export const setBillPaid = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), paid: z.boolean() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Bill.update(data.id, { paid: data.paid });
    return { ok: true };
  });

export const deleteBill = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Bill.delete(data.id);
    return { ok: true };
  });

export const saveGoal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ target_amount: z.number(), monthly_contribution: z.number() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const existing = await base.entities.Goal.filter({ type: "emergency" }, { limit: 1 });
    const payload = {
      name: "Emergency fund",
      type: "emergency",
      target_amount: data.target_amount,
      monthly_contribution: data.monthly_contribution,
    };
    if (existing.items.length) return base.entities.Goal.update(existing.items[0].id, payload);
    return base.entities.Goal.create(payload);
  });

/* ---------- friends ---------- */

export const listFriends = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const user = context.user;
    const [all, shares] = await Promise.all([
      base.entities.Friendship.list("-created_date", 100),
      base.entities.FriendShare.filter({ viewer_email: user.email }, { limit: 50 }),
    ]);
    const mine = all.filter((f) => f.created_by_id === user.id);
    const incoming = all.filter((f) => f.created_by_id !== user.id);
    const accepted = mine.filter((f) => f.status === "accepted");
    return {
      friends: accepted.map((f) => ({
        id: f.id,
        email: f.friend_email,
        name: f.friend_name || f.friend_email,
        share: Boolean(f.share_progress),
      })),
      pending: mine
        .filter((f) => f.status === "pending")
        .map((f) => ({ id: f.id, email: f.friend_email, name: f.friend_name || f.friend_email })),
      invites: incoming
        .filter((f) => f.status === "pending")
        .map((f) => ({ id: f.id, email: f.inviter_email || f.friend_email, name: f.inviter_name || f.inviter_email })),
      sharing: Boolean(user.share_goals) || mine.some((f) => f.share_progress),
      sharedWithMe: shares.items.map((s) => ({
        id: s.id,
        name: s.owner_name || "A friend",
        budget: s.budget_percent || 0,
        emergency: s.emergency_percent || 0,
        debt: s.debt_percent || 0,
        investments: s.investments_percent || 0,
      })),
    };
  });

export const inviteFriend = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ email: z.string().email() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const user = context.user;
    const email = data.email.toLowerCase();
    if (email === (user.email || "").toLowerCase()) {
      throw Object.assign(new Error("That's your own email"), { status: 400 });
    }
    const existing = await base.entities.Friendship.filter({ friend_email: email }, { limit: 1 });
    if (existing.items.length) return { ok: true, already: true };
    await base.entities.Friendship.create({
      friend_email: email,
      inviter_email: user.email,
      inviter_name: user.full_name || user.email,
      status: "pending",
      share_progress: false,
    });
    return { ok: true };
  });

export const acceptInvite = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const user = context.user;
    const record = await base.asServiceRole.entities.Friendship.get(data.id);
    if ((record.friend_email || "").toLowerCase() !== (user.email || "").toLowerCase()) {
      throw Object.assign(new Error("This invitation isn't yours"), { status: 403 });
    }
    await base.asServiceRole.entities.Friendship.update(data.id, {
      status: "accepted",
      friend_name: user.full_name || user.email,
    });
    const reverse = await base.entities.Friendship.filter(
      { friend_email: record.inviter_email || "" },
      { limit: 1 },
    );
    if (!reverse.items.length) {
      await base.entities.Friendship.create({
        friend_email: record.inviter_email,
        friend_name: record.inviter_name,
        inviter_email: user.email,
        inviter_name: user.full_name || user.email,
        status: "accepted",
        share_progress: false,
      });
    }
    return { ok: true };
  });

export const setSharing = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ enabled: z.boolean() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const user = context.user;
    const all = await base.entities.Friendship.list("-created_date", 100);
    const mine = all.filter((f) => f.created_by_id === user.id);

    for (const friend of mine) {
      await base.entities.Friendship.update(friend.id, { share_progress: data.enabled });
    }
    try {
      await base.auth.updateMe({ share_goals: data.enabled });
    } catch {
      // the friendship records below still carry the preference
    }

    const existing = await base.entities.FriendShare.list("-created_date", 100);
    const own = existing.filter((s) => s.created_by_id === user.id);

    if (!data.enabled) {
      for (const share of own) await base.entities.FriendShare.delete(share.id);
      return { ok: true, sharing: false };
    }

    const accepted = mine.filter((f) => f.status === "accepted");
    if (!accepted.length) return { ok: true, sharing: true };

    const progress = await buildProgress(base);
    const pct = (a, b) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0);
    const payload = {
      owner_email: user.email,
      owner_name: user.full_name || user.email,
      budget_percent: pct(progress.budgets.spent, progress.budgets.limit),
      emergency_percent: pct(progress.emergency.saved, progress.emergency.target),
      debt_percent: pct(progress.debt.paid, progress.debt.original),
      investments_percent: pct(progress.investments.contributed, progress.investments.value),
    };

    for (const friend of accepted) {
      const found = own.find((s) => s.viewer_email === friend.friend_email);
      if (found) await base.entities.FriendShare.update(found.id, payload);
      else await base.entities.FriendShare.create({ viewer_email: friend.friend_email, ...payload });
    }
    return { ok: true, sharing: true };
  });

export const sendCheer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ share_id: z.string() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const user = context.user;
    const share = await base.asServiceRole.entities.FriendShare.get(data.share_id);
    if ((share.viewer_email || "").toLowerCase() !== (user.email || "").toLowerCase()) {
      throw Object.assign(new Error("That friend hasn't shared with you"), { status: 403 });
    }
    let to = share.owner_email;
    if (!to && share.created_by_id) {
      const owner = await base.asServiceRole.entities.User.get(share.created_by_id).catch(() => null);
      to = owner?.email;
    }
    if (!to) throw Object.assign(new Error("That friend needs a Pearl account first"), { status: 400 });
    await base.entities.Cheer.create({
      to_email: to,
      from_email: user.email,
      from_name: user.full_name || user.email,
    });
    return { ok: true };
  });

export const removeFriend = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Friendship.delete(data.id);
    return { ok: true };
  });