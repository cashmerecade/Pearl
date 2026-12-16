import { createFileRoute } from "@tanstack/react-router";
import BudgetDetail from "@/components/progress/BudgetDetail";
import DebtDetail from "@/components/progress/DebtDetail";
import DetailShell from "@/components/progress/DetailShell";
import EmergencyDetail from "@/components/progress/EmergencyDetail";
import InvestmentDetail from "@/components/progress/InvestmentDetail";
import { getProgressDetail } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/progress_/$area")({
  loader: ({ params }) => getProgressDetail({ data: { area: params.area } }),
  head: () => ({ meta: [{ title: "Progress · Pearl" }] }),
  component: ProgressDetailPage,
});

const META = {
  budgets: { title: "Monthly budgets", subtitle: "Where this month is going." },
  emergency: { title: "Emergency fund", subtitle: "Three months of calm." },
  debt: { title: "Debt payoff", subtitle: "Two ways to get there." },
  investments: { title: "Investments", subtitle: "Your money, and what the market added." },
};

function ProgressDetailPage() {
  const { area } = Route.useParams();
  const { progress, history } = Route.useLoaderData();
  const meta = META[area];

  if (!meta) {
    return (
      <DetailShell title="Not here yet" subtitle="Pick one of the four goals on Progress.">
        <div />
      </DetailShell>
    );
  }

  return (
    <DetailShell title={meta.title} subtitle={meta.subtitle}>
      {area === "budgets" ? <BudgetDetail budgets={progress.budgets} history={history} /> : null}
      {area === "emergency" ? <EmergencyDetail emergency={progress.emergency} history={history} /> : null}
      {area === "debt" ? <DebtDetail debt={progress.debt} history={history} /> : null}
      {area === "investments" ? (
        <InvestmentDetail investments={progress.investments} history={history} />
      ) : null}
    </DetailShell>
  );
}