import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import Oyster from "@/components/pearl/Oyster";
import PageTitle from "@/components/pearl/PageTitle";
import SubscriptionRow from "@/components/subscriptions/SubscriptionRow";
import SubscriptionSummary from "@/components/subscriptions/SubscriptionSummary";
import { getSubscriptions, setSubscriptionStatus } from "@/lib/subscription-fns";
import { money2 } from "@/lib/format";

export const Route = createFileRoute("/_authed/subscriptions")({
  loader: () => getSubscriptions(),
  head: () => ({ meta: [{ title: "Subscriptions · Pearl" }] }),
  component: SubscriptionsPage,
});

function SubscriptionsPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const save = useServerFn(setSubscriptionStatus);
  const [busy, setBusy] = useState("");

  const toggle = async (item) => {
    setBusy(item.id);
    try {
      await save({ data: { id: item.id, status: item.status === "ignored" ? "active" : "ignored" } });
      await router.invalidate();
    } catch (error) {
      toast.error(error?.message || "That didn't save");
    } finally {
      setBusy("");
    }
  };

  const active = data.items.filter((item) => item.status !== "ignored");
  const ignored = data.items.filter((item) => item.status === "ignored");

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow="Recurring charges"
        title="Subscriptions"
        subtitle="Pearl reads your last year of charges and watches the price of anything that repeats."
      />

      {data.increases.length ? (
        <section className="pearl-card border-[#C08B6F]/25 bg-[#F7EDE7]/70 p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-[#B4735A]" strokeWidth={1.8} />
            <h2 className="text-[11px] uppercase tracking-[0.16em] text-[#A0705A]">
              {data.increases.length === 1 ? "A price went up" : "Prices went up"}
            </h2>
          </div>
          <ul className="mt-3 space-y-2">
            {data.increases.map((item) => (
              <li key={item.id} className="flex items-baseline justify-between gap-3">
                <span className="truncate text-[13px] text-[#3A342C]">{item.name}</span>
                <span className="num shrink-0 text-[12px] text-[#A0705A]">
                  +{money2(item.increase)} · now {money2(item.amount)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed text-[#A0705A]/80">
            Compared with what you were paying before. Cancel or renegotiate before the next charge.
          </p>
        </section>
      ) : null}

      <SubscriptionSummary monthly={data.monthly} yearly={data.yearly} count={data.count} next={data.next} />

      {active.length ? (
        <section>
          <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">
            {active.length} recurring {active.length === 1 ? "charge" : "charges"}
          </h2>
          <ul className="pearl-card divide-y divide-[#4A3E30]/8 overflow-hidden p-0">
            {active.map((item) => (
              <SubscriptionRow key={item.id} item={item} busy={busy} onToggle={toggle} />
            ))}
          </ul>
        </section>
      ) : (
        <div className="pearl-card p-8 text-center">
          <Oyster size={44} className="mx-auto mb-3" />
          <p className="text-[13.5px] text-[#3A342C]">No repeating charges found yet.</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#8A8378]">
            Two or three charges from the same merchant at the same amount is all Pearl needs. Upload a few months of
            statements and check back.
          </p>
        </div>
      )}

      {ignored.length ? (
        <section>
          <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Muted</h2>
          <ul className="pearl-card divide-y divide-[#4A3E30]/8 overflow-hidden p-0">
            {ignored.map((item) => (
              <SubscriptionRow key={item.id} item={item} busy={busy} onToggle={toggle} />
            ))}
          </ul>
        </section>
      ) : null}

      <p className="px-1 pt-1 text-center text-[10.5px] leading-relaxed text-[#BEB2A1]">
        Percentages of your own charges only · nothing leaves your account
      </p>
    </div>
  );
}