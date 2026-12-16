import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Search, Upload } from "lucide-react";
import { toast } from "sonner";
import PageTitle from "@/components/pearl/PageTitle";
import Sheet from "@/components/pearl/Sheet";
import UploadSheet from "@/components/settings/UploadSheet";
import RecurringCard from "@/components/transactions/RecurringCard";
import TxRow from "@/components/transactions/TxRow";
import { listTransactions, setTransactionCategory } from "@/lib/server-fns";
import { getRecurring } from "@/lib/statement-fns";
import { money2 } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/transactions")({
  head: () => ({ meta: [{ title: "Transactions · Pearl" }] }),
  component: TransactionsPage,
});

function dayLabel(iso) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const date = new Date(`${iso}T12:00:00`);
  const diff = Math.round((today - date) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

function TransactionsPage() {
  const router = useRouter();
  const list = useServerFn(listTransactions);
  const recurringFn = useServerFn(getRecurring);
  const setCategory = useServerFn(setTransactionCategory);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [recurring, setRecurring] = useState([]);
  const [uploadOpen, setUploadOpen] = useState(false);

  const load = useCallback(
    async (offset = 0) => {
      setLoading(true);
      const res = await list({ data: { search: query, category: filter, reviewOnly, offset } });
      setData((current) =>
        offset === 0 || !current ? res : { ...res, items: [...current.items, ...res.items] },
      );
      setLoading(false);
    },
    [query, filter, reviewOnly],
  );

  useEffect(() => {
    const id = setTimeout(() => load(0), 200);
    return () => clearTimeout(id);
  }, [load]);

  useEffect(() => {
    recurringFn()
      .then(setRecurring)
      .catch(() => setRecurring([]));
  }, []);

  const groups = useMemo(() => {
    const map = new Map();
    (data?.items || []).forEach((tx) => {
      if (!map.has(tx.date)) map.set(tx.date, []);
      map.get(tx.date).push(tx);
    });
    return [...map.entries()].map(([date, items]) => ({ date, label: dayLabel(date), items }));
  }, [data]);

  const filters = ["All", "Needs review", ...(data?.categories || []).map((c) => c.name)];

  const pick = async (category) => {
    const tx = editing;
    setEditing(null);
    await setCategory({ data: { id: tx.id, category } });
    await load(0);
    router.invalidate();
    toast.success(`Moved to ${category}`);
  };

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow={data?.items?.length ? `${data.total} shown` : "Your statements"}
        title="Transactions"
        subtitle="Transfers and card payments stay out of your spending."
      />

      <div className="pearl-card flex items-center gap-2.5 px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-[#A89C8B]" strokeWidth={1.8} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search merchants or categories"
          className="w-full bg-transparent text-[13.5px] text-[#262320] placeholder:text-[#B0A493] focus:outline-none"
        />
      </div>

      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {filters.map((option) => {
          const isReview = option === "Needs review";
          const active = isReview ? reviewOnly : filter === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => {
                if (isReview) setReviewOnly((value) => !value);
                else {
                  setReviewOnly(false);
                  setFilter(option);
                }
              }}
              className={cn(
                "press shrink-0 rounded-full px-3.5 py-1.5 text-[12px] transition-colors",
                active
                  ? "bg-[#C1A9BD] font-medium text-[#2A2621]"
                  : "border border-[#4A3E30]/10 bg-white/60 text-[#8A8378]",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>

      <RecurringCard items={recurring} />

      {groups.map((group) => (
        <section key={group.date}>
          <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">{group.label}</h2>
          <div className="pearl-card overflow-hidden p-0">
            {group.items.map((tx) => (
              <TxRow key={tx.id} tx={tx} onSelect={setEditing} />
            ))}
          </div>
        </section>
      ))}

      {data && !groups.length && !loading ? (
        <div className="pearl-card p-8 text-center">
          <p className="text-[13.5px] text-[#3A342C]">
            {query || reviewOnly || filter !== "All" ? "Nothing matches that yet." : "No transactions yet."}
          </p>
          <p className="mt-1.5 text-[12px] text-[#8A8378]">
            Upload a statement and Pearl sorts every charge into a category.
          </p>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="press mt-5 inline-flex items-center gap-2 rounded-full bg-[#C1A9BD] px-5 py-2.5 text-[13px] font-medium text-[#2A2621]"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.8} />
            Upload a statement
          </button>
        </div>
      ) : null}

      {loading ? <p className="py-4 text-center text-[12px] text-[#A89C8B]">Loading…</p> : null}

      {data?.has_more ? (
        <button
          type="button"
          onClick={() => load(data.items.length)}
          className="press w-full rounded-full border border-[#4A3E30]/12 bg-white/60 py-2.5 text-[12.5px] text-[#3A342C]"
        >
          Load more
        </button>
      ) : null}

      <Sheet
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? editing.merchant : ""}
        description={editing ? `${money2(editing.amount)} · change the category` : ""}
      >
        <div className="grid grid-cols-2 gap-2">
          {(data?.categories || []).map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => pick(category.name)}
              className="press rounded-2xl border border-[#4A3E30]/10 bg-white/70 px-4 py-3 text-left text-[13px] text-[#3A342C]"
            >
              {category.name}
            </button>
          ))}
        </div>
      </Sheet>

      <UploadSheet open={uploadOpen} onClose={() => setUploadOpen(false)} accounts={data?.accounts || []} />
    </div>
  );
}