import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import Sheet from "@/components/pearl/Sheet";
import { deleteCategory, saveCategory } from "@/lib/server-fns";

const field =
  "rounded-2xl border border-[#4A3E30]/12 bg-white/75 px-3.5 py-2 text-[13px] text-[#262320] placeholder:text-[#B0A493] focus:border-[#4A3E30]/30 focus:outline-none";

const num = (value) => {
  const parsed = Number.parseFloat(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const LOCKED = ["Income", "Transfer", "Credit card payment", "Uncategorized"];

export default function CategorySheet({ open, onClose, categories }) {
  const router = useRouter();
  const save = useServerFn(saveCategory);
  const remove = useServerFn(deleteCategory);
  const [rows, setRows] = useState(categories);
  const [draft, setDraft] = useState("");

  useEffect(() => setRows(categories), [categories]);

  const commit = async (row, patch) => {
    const next = { ...row, ...patch };
    setRows((list) => list.map((item) => (item.id === row.id ? next : item)));
    await save({
      data: { id: row.id, name: next.name, limit: num(next.limit), kind: next.kind || "spending" },
    });
    router.invalidate();
  };

  const add = async () => {
    if (!draft.trim()) return;
    await save({ data: { name: draft.trim(), limit: 0, kind: "spending" } });
    setDraft("");
    router.invalidate();
    toast.success("Category added");
  };

  const destroy = async (row) => {
    await remove({ data: { id: row.id } });
    router.invalidate();
    toast.success("Category removed");
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Categories"
      description="Monthly limits are what your budget is built from."
    >
      <ul className="space-y-2">
        {rows.map((row) => {
          const spending = (row.kind || "spending") === "spending";
          return (
            <li key={row.id} className="flex items-center gap-2">
              <input
                className={`${field} flex-1`}
                defaultValue={row.name}
                onBlur={(event) => {
                  const name = event.target.value.trim();
                  if (name && name !== row.name) commit(row, { name });
                }}
              />
              {spending ? (
                <input
                  className={`${field} w-24 text-right`}
                  defaultValue={row.limit || ""}
                  placeholder="Limit"
                  inputMode="decimal"
                  onBlur={(event) => commit(row, { limit: num(event.target.value) })}
                />
              ) : (
                <span className="w-24 text-right text-[11px] text-[#A89C8B]">
                  {row.kind === "income" ? "Money in" : "Not spending"}
                </span>
              )}
              {LOCKED.includes(row.name) ? (
                <span className="w-5" />
              ) : (
                <button
                  type="button"
                  aria-label={`Remove ${row.name}`}
                  onClick={() => destroy(row)}
                  className="press flex h-6 w-5 items-center justify-center text-[#C0B4A3] hover:text-[#B4735A]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-center gap-2 border-t border-[#4A3E30]/8 pt-4">
        <input
          className={`${field} flex-1`}
          placeholder="New category"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="button"
          onClick={add}
          className="press rounded-full bg-[#C1A9BD] px-4 py-2 text-[12.5px] font-medium text-[#2A2621]"
        >
          Add
        </button>
      </div>
    </Sheet>
  );
}