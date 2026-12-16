import { createFileRoute, Link } from "@tanstack/react-router";
import Oyster from "@/components/pearl/Oyster";
import PageTitle from "@/components/pearl/PageTitle";
import FriendsGoalsCard from "@/components/progress/FriendsGoalsCard";
import ProgressCard from "@/components/progress/ProgressCard";
import { money } from "@/lib/format";
import { getProgressData } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/progress")({
  loader: () => getProgressData(),
  head: () => ({ meta: [{ title: "Progress · Pearl" }] }),
  component: ProgressPage,
});

function ProgressPage() {
  const data = Route.useLoaderData();
  const { budgets, emergency, debt, investments } = data;

  if (!data.hasAccounts) {
    return (
      <div className="space-y-4">
        <PageTitle eyebrow="December" title="Progress" subtitle="Four things quietly moving forward." />
        <div className="pearl-card flex flex-col items-center p-8 text-center">
          <Oyster size={44} className="mb-3" />
          <p className="text-[14px] text-[#3A342C]">Progress starts with your accounts.</p>
          <p className="mt-1.5 text-[12.5px] text-[#8A8378]">Add one and Pearl fills in these four bars.</p>
          <Link
            to="/accounts"
            className="press mt-5 inline-flex rounded-full bg-[#C1A9BD] px-5 py-2.5 text-[13px] font-medium text-[#2A2621]"
          >
            Go to accounts
          </Link>
        </div>
      </div>
    );
  }

  const closest = [...budgets.categories]
    .filter((c) => c.limit > 0)
    .sort((a, b) => b.spent / (b.limit || 1) - a.spent / (a.limit || 1))[0];
  const investedShare = investments.value > 0 ? Math.round((investments.contributed / investments.value) * 100) : 0;

  return (
    <div className="space-y-4">
      <PageTitle eyebrow={data.month.label} title="Progress" subtitle="Four things quietly moving forward." />

      <ProgressCard
        to="/progress/budgets"
        title="Monthly budgets"
        value={budgets.spent}
        max={budgets.limit || 1}
        display={budgets.limit ? money(Math.max(budgets.limit - budgets.spent, 0)) : money(budgets.spent)}
        caption={budgets.limit ? `left of ${money(budgets.limit)}` : "spent — no limits set"}
        footer={
          closest
            ? `${closest.name} is closest to its limit — ${money(Math.max(closest.limit - closest.spent, 0))} to go.`
            : "Add category limits in Settings to see this fill."
        }
      />

      <ProgressCard
        to="/progress/emergency"
        title="Emergency fund"
        value={emergency.saved}
        max={emergency.target || 1}
        display={money(emergency.saved)}
        caption={emergency.target ? `of ${money(emergency.target)}` : "set a target"}
        footer={
          emergency.target
            ? `You put in ${money(emergency.monthly)} a month${emergency.finish ? ` · done around ${emergency.finish}` : ""}.`
            : "Tap to set your target and monthly amount."
        }
        tone="sand"
        delay={90}
      />

      <ProgressCard
        to="/progress/debt"
        title="Debt payoff"
        value={debt.paid}
        max={debt.original || 1}
        display={money(debt.paid)}
        caption={`of ${money(debt.original)} paid`}
        footer={
          debt.debts.length
            ? `Avalanche saves you ${money(Math.max(debt.snowball.interest - debt.avalanche.interest, 0))} in interest.`
            : "No balances owed — nothing to pay down."
        }
        delay={160}
      />

      <ProgressCard
        to="/progress/investments"
        title="Investments"
        value={investments.value}
        max={investments.value || 1}
        display={money(investments.value)}
        footer={
          investments.value
            ? `You put in ${money(investments.contributed)} (${investedShare}%) and gained ${money(
                Math.max(investments.gained, 0),
              )} in the market.`
            : "Add a brokerage or retirement account to see this."
        }
        tone="sand"
        delay={230}
      />

      <FriendsGoalsCard friends={data.friendsGoals || []} cheers={data.cheers || []} />
    </div>
  );
}