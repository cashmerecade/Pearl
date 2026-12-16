import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import Oyster from "@/components/pearl/Oyster";
import Sheet from "@/components/pearl/Sheet";
import { createBill, setBillPaid } from "@/lib/server-fns";
import { isoDate } from "@/lib/finance";
import { money2 } from "@/lib/format";

const field =
  "w-full rounded-2xl border border-[#4A3E30]/12 bg-white/75 px-4 py-2.5 text-[13.5px] text-[#262320] placeholder:text-[#B0A493] focus:border-[#4A3E30]/30 focus:outline-none";

const dueLabel = (iso) => {
  if (!iso) return "";
  const date = new Date(`${iso}T12:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export default function BillsCard({ bills }) {
  const router = useRouter();
  const markPaid = useServerFn(setBillPaid);
  const addBill = useServerFn(createBill);
  const [rows, setRows] = useState(bills);
  const [paying, setPaying] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", amount: "", due_date: isoDate(new Date()) });

  useEffect(() => setRows(bills), [bills]);

  const pay = async (id) => {
    if (paying) return;
    setPaying(id);
    setTimeout(async () => {
      setRows((current) => current.filter((bill) => bill.id !== id));
      setPaying(null);
      await markPaid({ data: { id, paid: true } });
      router.invalidate();
    }, 700);
  };

  const submit = async () => {
    const amount = Number.parseFloat(form.amount);
    if (!form.name.trim() || !Number.isFinite(amount)) {
      toast.error("Add a name and an amount");
      return;
    }
    await addBill({ data: { name: form.name.trim(), amount, due_date: form.due_date } });
    setForm({ name: "", amount: "", due_date: isoDate(new Date()) });
    setOpen(false);
    router.invalidate();
    toast.success("Bill added");
  };

  return (
    <section className="pearl-card overflow-hidden p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[#262320]">Upcoming bills</h2>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="press flex items-center gap-1 text-[11.5px] text-[#8A8378]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
          Add
        </button>
      </div>
      <ul className="mt-4">
        <AnimatePresence initial={false}>
          {rows.map((bill) => {
            const isPaying = paying === bill.id;
            return (
              <motion.li
                key={bill.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: 28, height: 0, marginTop: 0 }}
                transition={{ type: "spring", stiffness: 340, damping: 34 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-3 border-b border-[#4A3E30]/8 py-3.5 last:border-b-0">
                  <button
                    type="button"
                    aria-label={`Mark ${bill.name} paid`}
                    onClick={() => pay(bill.id)}
                    className={`press flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isPaying ? "border-[#A98CA6] bg-[#A98CA6]" : "border-[#4A3E30]/20 hover:border-[#4A3E30]/45"
                    }`}
                  >
                    {isPaying ? (
                      <motion.svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <motion.path
                          d="M2.5 7.4 5.4 10.2 11.5 3.9"
                          stroke="#FBF8F3"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        />
                      </motion.svg>
                    ) : null}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] text-[#262320]">{bill.name}</p>
                    <p className="text-[11.5px] text-[#A89C8B]">Due {dueLabel(bill.due_date)}</p>
                  </div>
                  <span className="num text-[14px] font-medium text-[#262320]">{money2(bill.amount)}</span>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Oyster size={38} />
          <p className="text-[13px] text-[#8A8378]">Nothing due — add a bill to track it here.</p>
        </div>
      ) : null}

      <Sheet open={open} onClose={() => setOpen(false)} title="Add a bill" description="It shows up here until you mark it paid.">
        <div className="space-y-3">
          <input
            className={field}
            placeholder="Bill name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
          <input
            className={field}
            placeholder="Amount"
            inputMode="decimal"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
          />
          <input
            className={field}
            type="date"
            value={form.due_date}
            onChange={(event) => setForm((current) => ({ ...current, due_date: event.target.value }))}
          />
          <button
            type="button"
            onClick={submit}
            className="press w-full rounded-full bg-[#C1A9BD] py-3 text-[13.5px] font-medium text-[#2A2621]"
          >
            Add bill
          </button>
        </div>
      </Sheet>
    </section>
  );
}