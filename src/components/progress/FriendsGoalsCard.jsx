import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import Bar from "@/components/pearl/Bar";
import { sendCheer } from "@/lib/server-fns";

const METRICS = [
  { key: "budget", label: "Budget" },
  { key: "emergency", label: "Emergency" },
  { key: "debt", label: "Debt" },
  { key: "investments", label: "Invested" },
];

export default function FriendsGoalsCard({ friends, cheers }) {
  const cheer = useServerFn(sendCheer);
  const [sent, setSent] = useState([]);
  const [busy, setBusy] = useState("");

  const send = async (friend) => {
    setBusy(friend.id);
    try {
      await cheer({ data: { share_id: friend.shareId } });
      setSent((current) => [...current, friend.id]);
      toast.success(`Cheer sent to ${friend.name}`);
    } catch (error) {
      toast.error(error?.message || "Couldn't send that cheer");
    } finally {
      setBusy("");
    }
  };

  if (!friends?.length) return null;

  return (
    <section className="pearl-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#A89C8B]">Friends' goals</h2>
        <span className="text-[10.5px] text-[#B0A493]">percentages only</span>
      </div>

      <ul className="mt-4 space-y-5">
        {friends.map((friend) => (
          <li key={friend.id}>
            <div className="flex items-center justify-between gap-3">
              <p className="min-w-0 truncate text-[13.5px] text-[#262320]">{friend.name}</p>
              {friend.sharing ? (
                <button
                  type="button"
                  disabled={busy === friend.id || sent.includes(friend.id)}
                  onClick={() => send(friend)}
                  className="press shrink-0 rounded-full bg-[#E7DBE6] px-3 py-1 text-[11px] font-medium text-[#6B5A68] disabled:opacity-60"
                >
                  {sent.includes(friend.id) ? "Cheered ✓" : "Cheer"}
                </button>
              ) : (
                <span className="shrink-0 text-[10.5px] text-[#B0A493]">Not sharing yet</span>
              )}
            </div>
            {friend.sharing ? (
              <div className="mt-2.5 grid grid-cols-2 gap-x-5 gap-y-2.5">
                {METRICS.map((metric) => (
                  <div key={metric.key}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[9.5px] uppercase tracking-[0.12em] text-[#B0A493]">{metric.label}</span>
                      <span className="num text-[10.5px] text-[#8A8378]">{friend[metric.key]}%</span>
                    </div>
                    <div className="mt-1">
                      <Bar value={friend[metric.key]} max={100} height={4} />
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      {cheers?.length ? (
        <p className="mt-4 border-t border-[#4A3E30]/8 pt-3 text-[11px] text-[#8A8378]">
          {cheers[0].from} cheered you on
        </p>
      ) : null}
    </section>
  );
}