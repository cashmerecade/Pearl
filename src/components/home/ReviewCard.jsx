import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import Oyster from "@/components/pearl/Oyster";
import Sheet from "@/components/pearl/Sheet";
import { money2 } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ReviewCard({ queue, count, categories, onReview }) {
  const [local, setLocal] = useState(queue);
  const [open, setOpen] = useState(false);

  useEffect(() => setLocal(queue), [queue]);

  const current = local[0];
  const left = Math.max(count - (queue.length - local.length), local.length);

  const accept = async () => {
    if (!current) return;
    const item = current;
    setLocal((items) => items.slice(1));
    await onReview(item.id, item.category === "Uncategorized" ? null : item.category);
  };

  const choose = async (category) => {
    if (!current) return;
    const item = current;
    setOpen(false);
    setLocal((items) => items.slice(1));
    await onReview(item.id, category);
  };

  return (
    <section className="pearl-card p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[#262320]">To review</h2>
        <span className="num text-[11.5px] text-[#A89C8B]">{left} left</span>
      </div>

      <AnimatePresence mode="wait">
        {current ? (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            <div className="mt-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[15px] text-[#262320]">{current.merchant}</p>
                <p className="mt-0.5 text-[11.5px] text-[#A89C8B]">
                  {new Date(`${current.date}T12:00:00`).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                  {" · "}
                  {current.category === "Uncategorized" ? "Pick a category" : `Looks like ${current.category}`}
                </p>
              </div>
              <span className="num shrink-0 text-[15px] font-medium text-[#262320]">{money2(current.amount)}</span>
            </div>
            <div className="mt-4 flex gap-2">
              {current.category !== "Uncategorized" ? (
                <button
                  type="button"
                  onClick={accept}
                  className="press flex-1 rounded-full bg-[#C1A9BD] py-2.5 text-[13px] font-medium text-[#2A2621]"
                >
                  Looks right
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(true)}
                className={cn(
                  "press flex-1 rounded-full py-2.5 text-[13px] font-medium",
                  current.category === "Uncategorized"
                    ? "bg-[#C1A9BD] text-[#2A2621]"
                    : "border border-[#4A3E30]/15 bg-white/70 text-[#4A4137]",
                )}
              >
                {current.category === "Uncategorized" ? "Choose a category" : "Change"}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-5 flex flex-col items-center gap-2 text-center"
          >
            <Oyster size={38} />
            <p className="flex items-center gap-2 text-[13px] text-[#6F7A68]">
              <Check className="h-4 w-4" strokeWidth={1.8} />
              Nothing waiting — your month is tidy.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {current ? (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#B0A493]">
          <Sparkles className="h-3 w-3" strokeWidth={1.6} />
          Pearl learns from your corrections
        </p>
      ) : null}

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Choose a category"
        description="This also teaches Pearl how to sort similar charges."
      >
        <div className="grid grid-cols-2 gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => choose(category)}
              className="press rounded-2xl border border-[#4A3E30]/10 bg-white/70 px-4 py-3 text-left text-[13px] text-[#3A342C]"
            >
              {category}
            </button>
          ))}
        </div>
      </Sheet>
    </section>
  );
}