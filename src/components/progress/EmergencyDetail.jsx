import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import Bar from "@/components/pearl/Bar";
import Sheet from "@/components/pearl/Sheet";
import TrendChart from "@/components/pearl/TrendChart";
import { money } from "@/lib/format";
import { saveGoal } from "@/lib/server-fns";

const field =
  "w-full rounded-2xl border border-[#4A3E30]/12 bg-white/75 px-4 py-2.5 text-[13.5px] text-[#262320] placeholder:text-[#B0A493] focus:border-[#4A3E30]/30 focus:outline-none";

export default function EmergencyDetail({ emergency, history }) {
  const router = useRouter();
  const save = useServerFn(saveGoal);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    target: emergency.target ? String(emergency.target) : "",
    monthly: emergency.monthly ? String(emergency.monthly) : "",
  });

  const percent = emergency.target ? Math.round((emergency.saved / emergency.target) * 100) : 0;
  const remaining = Math.max(emergency.target - emergency.saved, 0);

  const submit = async () => {
    const target = Number.parseFloat(form.target);
    const monthly = Number.parseFloat(form.monthly);
    if (!Number.isFinite(target) || target <= 0) {
      toast.error("Add a target amount");
      return;
    }
    await save({ data: { target_amount: target, monthly_contribution: Number.isFinite(monthly) ? monthly : 0 } });
    setOpen(false);
    router.invalidate();
    toast.success("Goal updated");
  };

  return (
    <>
      <section className="pearl-card p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Saved</span>
          <span className="num text-[12px] text-[#8A8378]">{percent}% of goal</span>
        </div>
        <p className="num mt-2 text-[34px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
          {money(emergency.saved)}
        </p>
        <div className="mt-4">
          <Bar value={emergency.saved} max={emergency.target || 1} height={6} tone="sand" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#4A3E30]/8 pt-4">
          <div>
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">You put in</p>
            <p className="num mt-1 text-[14px] font-medium text-[#262320]">
              {emergency.monthly ? `${money(emergency.monthly)} / mo` : "Not set"}
            </p>
          </div>
          <div>
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">Finish around</p>
            <p className="mt-1 text-[14px] font-medium text-[#262320]">{emergency.finish || "—"}</p>
          </div>
        </div>
        <p className="mt-4 rounded-2xl bg-white/60 px-4 py-3 text-[11.5px] leading-relaxed text-[#8A8378]">
          {emergency.target
            ? `${money(remaining)} to go${emergency.monthsLeft ? ` · about ${emergency.monthsLeft} months at this pace` : ""}.`
            : "Set a target so Pearl can estimate your finish date."}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="press mt-3 w-full rounded-full border border-[#4A3E30]/12 bg-white/70 py-2.5 text-[12.5px] font-medium text-[#3A342C]"
        >
          Adjust goal
        </button>
      </section>

      <section className="pearl-card p-6">
        <h2 className="text-[14px] font-medium text-[#262320]">How it grew</h2>
        {history.length > 1 ? (
          <div className="mt-4">
            <TrendChart data={history} height={140} />
          </div>
        ) : (
          <p className="mt-2 text-[12px] leading-relaxed text-[#8A8378]">
            Pearl records your savings balance each day you visit, so this fills in over time.
          </p>
        )}
      </section>

      <Sheet open={open} onClose={() => setOpen(false)} title="Emergency fund goal" description="Your savings accounts count toward this.">
        <div className="space-y-3">
          <input
            className={field}
            placeholder="Target amount"
            inputMode="decimal"
            value={form.target}
            onChange={(event) => setForm((current) => ({ ...current, target: event.target.value }))}
          />
          <input
            className={field}
            placeholder="Monthly contribution"
            inputMode="decimal"
            value={form.monthly}
            onChange={(event) => setForm((current) => ({ ...current, monthly: event.target.value }))}
          />
          <button
            type="button"
            onClick={submit}
            className="press w-full rounded-full bg-[#C1A9BD] py-3 text-[13.5px] font-medium text-[#2A2621]"
          >
            Save goal
          </button>
        </div>
      </Sheet>
    </>
  );
}