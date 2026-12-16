import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Landmark, Loader2, RefreshCw, Unlink } from "lucide-react";
import { toast } from "sonner";
import OysterLoader from "@/components/pearl/OysterLoader";
import {
  connectBank,
  createLinkToken,
  disconnectBank,
  listBankConnections,
  syncBanks,
} from "@/lib/plaid-fns";

const SCRIPT = "https://cdn.plaid.com/link/v2/stable/link-initialize.js";

function loadPlaid() {
  if (window.Plaid) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load Plaid. Check your connection."));
    document.head.appendChild(script);
  });
}

function syncedLabel(value) {
  if (!value) return "Not synced yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not synced yet";
  return `Synced ${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

export default function BankLink() {
  const router = useRouter();
  const linkToken = useServerFn(createLinkToken);
  const connect = useServerFn(connectBank);
  const sync = useServerFn(syncBanks);
  const disconnect = useServerFn(disconnectBank);
  const list = useServerFn(listBankConnections);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState("");

  const refresh = async () => {
    const rows = await list().catch(() => []);
    setItems(rows);
  };

  useEffect(() => {
    refresh();
  }, []);

  const openLink = async () => {
    setBusy("link");
    try {
      await loadPlaid();
      const { link_token } = await linkToken();
      const handler = window.Plaid.create({
        token: link_token,
        onSuccess: async (public_token, metadata) => {
          setBusy("import");
          try {
            const result = await connect({
              data: { public_token, institution: metadata?.institution?.name || "Bank" },
            });
            if (result.imported) toast.success(`${result.imported} transactions imported`);
            else toast.success(result.note || "Bank linked — tap Sync to pull transactions");
            await refresh();
            router.invalidate();
          } catch (error) {
            toast.error(error?.message || "Couldn't finish linking");
          } finally {
            setBusy("");
          }
        },
        onExit: () => setBusy((current) => (current === "link" ? "" : current)),
      });
      handler.open();
    } catch (error) {
      setBusy("");
      toast.error(error?.message || "Couldn't open Plaid");
    }
  };

  const runSync = async () => {
    setBusy("sync");
    try {
      const result = await sync();
      toast.success(
        result.imported || result.updated
          ? `${result.imported} new, ${result.updated} updated`
          : "Everything is up to date",
      );
      await refresh();
      router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Couldn't sync");
    } finally {
      setBusy("");
    }
  };

  const remove = async (id) => {
    setBusy(id);
    try {
      await disconnect({ data: { id } });
      toast.success("Bank disconnected");
      await refresh();
    } catch (error) {
      toast.error(error?.message || "Couldn't disconnect");
    } finally {
      setBusy("");
    }
  };

  return (
    <section className="pearl-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6D6E4]">
            <Landmark className="h-3.5 w-3.5 text-[#7C6679]" strokeWidth={1.7} />
          </span>
          <div>
            <p className="text-[13px] text-[#3A342C]">{items.length ? "Linked banks" : "Link your bank"}</p>
            <p className="text-[11px] leading-relaxed text-[#A89C8B]">
              {items.length
                ? `${items.length} connection${items.length === 1 ? "" : "s"} syncing into Pearl`
                : "Skip the manual entry — connect a bank and Pearl imports balances and transactions."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openLink}
          disabled={busy === "link"}
          className="press shrink-0 rounded-full bg-[#C1A9BD] px-3.5 py-1.5 text-[11.5px] font-medium text-[#2A2621] disabled:opacity-60"
        >
          {busy === "link" ? "Opening…" : busy === "import" ? "Importing…" : "Link a bank"}
        </button>
      </div>

      {busy === "sync" || busy === "import" ? (
        <div className="mt-4 flex justify-center">
          <OysterLoader label={busy === "import" ? "Importing" : "Syncing"} size={30} />
        </div>
      ) : null}

      {items.length ? (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 rounded-2xl bg-white/60 px-3.5 py-2.5">
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] text-[#262320]">{item.institution}</span>
                <span className="block text-[10.5px] text-[#A89C8B]">
                  {item.account_count} account{item.account_count === 1 ? "" : "s"} · {syncedLabel(item.last_synced)}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label="Sync now"
                  onClick={runSync}
                  disabled={Boolean(busy)}
                  className="press flex h-7 w-7 items-center justify-center rounded-full bg-[#E7DBE6] text-[#6B6156] disabled:opacity-50"
                >
                  {busy === "sync" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
                  )}
                </button>
                <button
                  type="button"
                  aria-label={`Disconnect ${item.institution}`}
                  onClick={() => remove(item.id)}
                  disabled={Boolean(busy)}
                  className="press flex h-7 w-7 items-center justify-center rounded-full bg-[#F1E2ED] text-[#96674F] disabled:opacity-50"
                >
                  {busy === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} />
                  ) : (
                    <Unlink className="h-3.5 w-3.5" strokeWidth={1.8} />
                  )}
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[10.5px] leading-relaxed text-[#B0A493]">
          Pearl reads balances and transactions and keeps the access token private to your account.
        </p>
      )}
    </section>
  );
}