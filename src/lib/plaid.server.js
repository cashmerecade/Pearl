import { secrets } from "base44:runtime";
import { keywordCategory, normalizeMerchant, transferKind } from "@/lib/importing";

const SANDBOX = "https://sandbox.plaid.com";
const PRODUCTION = "https://production.plaid.com";

function baseUrl() {
  return String(secrets.get("PLAID_ENV") || "sandbox").toLowerCase() === "production" ? PRODUCTION : SANDBOX;
}

export async function plaid(path, body) {
  const client_id = secrets.get("PLAID_CLIENT_ID");
  const secret = secrets.get("PLAID_SECRET");
  if (!client_id || !secret) {
    throw Object.assign(new Error("Add your Plaid client ID and secret in Secrets, then try again."), { status: 400 });
  }
  const response = await fetch(`${baseUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id, secret, ...body }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error_message || payload?.display_message || "Plaid couldn't complete that request.";
    throw Object.assign(new Error(message), { status: 400 });
  }
  return payload;
}

function accountType(account) {
  if (account.type === "credit") return "credit_card";
  if (account.type === "loan") return "loan";
  if (account.type === "investment") return "brokerage";
  if (account.type === "depository") return account.subtype === "savings" ? "savings" : "checking";
  return "checking";
}

const accountKey = (institution, name, note) =>
  `${String(institution || "").toLowerCase().trim()}|${String(name || "").toLowerCase().trim()}|${String(
    note || "",
  ).toLowerCase().trim()}`;

// Re-linking a bank creates a new Plaid item for the same accounts. Match on the
// account id first, then on institution + mask + name, so a reconnect updates the
// existing balance instead of adding a second copy of the same account.
async function upsertAccounts(base, item, plaidAccounts) {
  const existing = await base.entities.Account.list("-created_date", 200);
  const byPlaidId = new Map(existing.filter((row) => row.plaid_account_id).map((row) => [row.plaid_account_id, row]));
  const byKey = new Map();
  for (const row of existing) {
    const key = accountKey(row.institution, row.name, row.note);
    if (!byKey.has(key)) byKey.set(key, row);
  }
  const map = new Map();

  for (const account of plaidAccounts) {
    const name = account.name || account.official_name || "Account";
    const note = account.mask ? `•••• ${account.mask}` : "";
    const institution = item.institution || "Bank";
    const payload = {
      name,
      type: accountType(account),
      balance: Number(account.balances?.current ?? account.balances?.available ?? 0),
      institution,
      note,
      plaid_account_id: account.account_id,
      plaid_item_id: item.id,
    };
    const found = byPlaidId.get(account.account_id) || byKey.get(accountKey(institution, name, note));
    if (found) {
      await base.entities.Account.update(found.id, payload);
      map.set(account.account_id, found.id);
    } else {
      const created = await base.entities.Account.create(payload);
      map.set(account.account_id, created.id);
    }
  }

  await collapseLinkedDuplicates(base);
  return map;
}

// Cleans up copies left by an earlier reconnect: keeps one linked account per
// institution + mask + name, moves its transactions over, and deletes the rest.
async function collapseLinkedDuplicates(base) {
  const accounts = await base.entities.Account.list("-created_date", 200);
  const groups = new Map();
  for (const account of accounts) {
    if (!account.plaid_account_id) continue;
    const key = accountKey(account.institution, account.name, account.note);
    groups.set(key, [...(groups.get(key) || []), account]);
  }

  for (const rows of groups.values()) {
    if (rows.length < 2) continue;
    const ordered = [...rows].sort((a, b) => String(b.updated_date || "").localeCompare(String(a.updated_date || "")));
    const keep = ordered[0];
    for (const duplicate of ordered.slice(1)) {
      await base.entities.Transaction.updateMany({ account_id: duplicate.id }, { $set: { account_id: keep.id } });
      await base.entities.Account.delete(duplicate.id);
    }
  }
}

function shapeTransaction(transaction, accountMap, rulesByPattern) {
  const date = transaction.authorized_date || transaction.date || new Date().toISOString().slice(0, 10);
  const merchant = transaction.merchant_name || transaction.name || "Unknown";
  const text = `${merchant} ${transaction.name || ""}`;
  const kind = transferKind(text);
  const learned = rulesByPattern.get(normalizeMerchant(merchant));
  const keyword = keywordCategory(text);
  const category =
    kind === "card_payment"
      ? "Credit card payment"
      : kind === "transfer"
        ? "Transfer"
        : learned || keyword || "Uncategorized";

  return {
    merchant,
    description: transaction.name || merchant,
    amount: -Number(transaction.amount || 0),
    date,
    month: String(date).slice(0, 7),
    category,
    account_id: accountMap.get(transaction.account_id) || null,
    source: "plaid",
    external_id: transaction.transaction_id,
    needs_review: category === "Uncategorized",
    reviewed: category !== "Uncategorized",
    is_transfer: kind === "transfer",
    is_card_payment: kind === "card_payment",
  };
}

async function findByExternalIds(base, ids) {
  const found = [];
  for (let index = 0; index < ids.length; index += 100) {
    const page = await base.entities.Transaction.filter(
      { external_id: { $in: ids.slice(index, index + 100) } },
      { limit: 100 },
    );
    found.push(...page.items);
  }
  return found;
}

export async function syncItem(base, item) {
  const accountsResponse = await plaid("/accounts/get", { access_token: item.access_token });
  const accountMap = await upsertAccounts(base, item, accountsResponse.accounts || []);

  const rules = await base.entities.CategoryRule.list("-created_date", 300);
  const rulesByPattern = new Map(rules.map((rule) => [rule.pattern, rule.category]));

  let cursor = item.cursor || undefined;
  const added = [];
  const changed = [];
  const removed = [];
  let hasMore = true;
  let guard = 0;

  while (hasMore && guard < 12) {
    const page = await plaid("/transactions/sync", {
      access_token: item.access_token,
      cursor,
      count: 250,
    });
    added.push(...(page.added || []));
    changed.push(...(page.modified || []));
    removed.push(...(page.removed || []));
    cursor = page.next_cursor;
    hasMore = Boolean(page.has_more);
    guard += 1;
  }

  const incoming = [...added, ...changed].map((transaction) =>
    shapeTransaction(transaction, accountMap, rulesByPattern),
  );
  const byExternal = new Map(incoming.filter((row) => row.external_id).map((row) => [row.external_id, row]));
  const existing = await findByExternalIds(base, [...byExternal.keys()]);
  const existingByExternal = new Map(existing.map((row) => [row.external_id, row]));

  const toCreate = [];
  const toUpdate = [];
  for (const [externalId, record] of byExternal) {
    const found = existingByExternal.get(externalId);
    if (found) toUpdate.push({ id: found.id, ...record });
    else toCreate.push(record);
  }

  for (let index = 0; index < toCreate.length; index += 200) {
    await base.entities.Transaction.bulkCreate(toCreate.slice(index, index + 200));
  }
  for (let index = 0; index < toUpdate.length; index += 200) {
    await base.entities.Transaction.bulkUpdate(toUpdate.slice(index, index + 200));
  }

  const removedIds = removed.map((row) => row.transaction_id).filter(Boolean);
  if (removedIds.length) {
    const gone = await findByExternalIds(base, removedIds);
    for (const row of gone) await base.entities.Transaction.delete(row.id);
  }

  await base.asServiceRole.entities.PlaidItem.update(item.id, {
    cursor: cursor || "",
    last_synced: new Date().toISOString(),
    account_count: accountMap.size,
  });

  return {
    imported: toCreate.length,
    updated: toUpdate.length,
    removed: removedIds.length,
    accounts: accountMap.size,
  };
}