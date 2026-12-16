const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const keyOf = (account) => {
  const inst = normalize(account.institution) || "manual";
  const name = normalize(account.name);
  const mask = normalize(account.mask || account.note?.match(/\d{4}/)?.[0] || "");
  return `${inst}|${name}${mask ? `|${mask}` : ""}`;
};

const preferred = (a, b) => {
  if (Boolean(b.plaid_account_id) !== Boolean(a.plaid_account_id)) return Boolean(a.plaid_account_id);
  return String(a.updated_date || "").localeCompare(String(b.updated_date || "")) >= 0;
};

export function dedupeInMemory(accounts) {
  const groups = new Map();
  for (const account of accounts) {
    const key = keyOf(account);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(account);
  }
  const keep = [];
  for (const rows of groups.values()) {
    if (rows.length === 1) {
      keep.push(rows[0]);
      continue;
    }
    keep.push([...rows].sort((a, b) => (preferred(a, b) ? -1 : 1))[0]);
  }
  return keep;
}

export async function dedupeAccounts(base) {
  const accounts = await base.entities.Account.list("-created_date", 200);
  const unique = dedupeInMemory(accounts);
  const keepIds = new Set(unique.map((account) => account.id));
  const duplicates = accounts.filter((account) => !keepIds.has(account.id));
  for (const duplicate of duplicates) {
    const winner = unique.find((account) => keyOf(account) === keyOf(duplicate));
    if (!winner) continue;
    await base.entities.Transaction.updateMany(
      { account_id: duplicate.id },
      { $set: { account_id: winner.id } },
    );
    await base.entities.Account.delete(duplicate.id);
  }
  return unique;
}
