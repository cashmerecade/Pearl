import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { secrets } from "base44:runtime";
import { requireUser } from "@/lib/auth-middleware";
import { plaid, syncItem } from "@/lib/plaid.server";

async function itemsFor(base, userId) {
  const page = await base.asServiceRole.entities.PlaidItem.filter(
    { user_id: userId },
    { sort: "-created_date", limit: 20 },
  );
  return page.items;
}

export const plaidMode = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(() => ({ sandbox: String(secrets.get("PLAID_ENV") || "sandbox").toLowerCase() !== "production" }));

export const createLinkToken = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const response = await plaid("/link/token/create", {
      user: { client_user_id: context.user.id },
      client_name: "Pearl",
      products: ["transactions"],
      country_codes: ["US"],
      language: "en",
      transactions: { days_requested: 180 },
    });
    return { link_token: response.link_token };
  });

export const connectBank = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ public_token: z.string().min(10), institution: z.string().max(80).optional() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const user = context.user;
    const exchange = await plaid("/item/public_token/exchange", { public_token: data.public_token });

    // Re-linking the same bank replaces the old connection instead of adding a second one.
    if (data.institution) {
      const previous = await itemsFor(base, user.id);
      for (const old of previous) {
        if ((old.institution || "").toLowerCase() === data.institution.toLowerCase()) {
          await base.asServiceRole.entities.PlaidItem.delete(old.id);
        }
      }
    }

    const item = await base.asServiceRole.entities.PlaidItem.create({
      user_id: user.id,
      item_id: exchange.item_id,
      access_token: exchange.access_token,
      institution: data.institution || "Bank",
      cursor: "",
      last_synced: new Date().toISOString(),
      account_count: 0,
    });

    let counts = { imported: 0, updated: 0, removed: 0, accounts: 0 };
    let note = "";
    try {
      counts = await syncItem(base, item);
    } catch (error) {
      note = error?.message || "Linked, but the first sync didn't finish.";
    }
    return { ...counts, note };
  });

export const syncBanks = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base = context.getBase44();
    const items = await itemsFor(base, context.user.id);
    const total = { imported: 0, updated: 0, removed: 0 };
    for (const item of items) {
      const counts = await syncItem(base, item);
      total.imported += counts.imported;
      total.updated += counts.updated;
      total.removed += counts.removed;
    }
    return total;
  });

export const listBankConnections = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const items = await itemsFor(context.getBase44(), context.user.id);
    const seen = new Set();
    return items
      .filter((item) => {
        const key = (item.institution || "bank").toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((item) => ({
        id: item.id,
        institution: item.institution || "Bank",
        last_synced: item.last_synced || "",
        account_count: item.account_count || 0,
      }));
  });

export const disconnectBank = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const base = context.getBase44();
    const record = await base.asServiceRole.entities.PlaidItem.get(data.id);
    if (record.user_id !== context.user.id) {
      throw Object.assign(new Error("That connection isn't yours"), { status: 403 });
    }
    await base.asServiceRole.entities.PlaidItem.delete(data.id);
    return { ok: true };
  });