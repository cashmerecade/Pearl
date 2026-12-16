import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import BillsCard from "@/components/home/BillsCard";
import EmptyHome from "@/components/home/EmptyHome";
import HabitsPill from "@/components/home/HabitsPill";
import MonthCard from "@/components/home/MonthCard";
import ReviewCard from "@/components/home/ReviewCard";
import RingCard from "@/components/home/RingCard";
import SubscriptionAlert from "@/components/home/SubscriptionAlert";
import PageTitle from "@/components/pearl/PageTitle";
import { greeting, longDate } from "@/lib/format";
import { getHomeData, reviewTransaction, setTransactionCategory } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/")({
  loader: () => getHomeData(),
  head: () => ({ meta: [{ title: "Home · Pearl" }] }),
  component: HomePage,
});

function HomePage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const { user } = useAuth();
  const review = useServerFn(reviewTransaction);
  const setCategory = useServerFn(setTransactionCategory);
  const now = new Date();

  if (!data.hasAccounts) return <EmptyHome accounts={data.accounts || []} />;

  const firstName = (user?.full_name || "").split(" ")[0] || "there";
  const categories = (data.categories || []).filter((name) => name !== "Uncategorized");
  const near = data.budgets.categories
    .filter((c) => c.limit > 0 && c.spent / c.limit >= 0.85)
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit)[0];
  const alert = near
    ? `${near.name} is ${Math.round((near.spent / near.limit) * 100)}% of its limit`
    : null;

  const handleReview = async (id, category) => {
    if (category) await setCategory({ data: { id, category } });
    else await review({ data: { id } });
    router.invalidate();
  };

  return (
    <div className="space-y-4">
      <PageTitle
        eyebrow={longDate(now)}
        title={`${greeting(now)}, ${firstName}`}
        subtitle="Bills first, then the rest of your month."
      />
      <HabitsPill habits={data.habits} insight={data.insight} />
      <SubscriptionAlert increases={data.subscriptions?.increases} />
      <RingCard month={data.month} alert={alert} />
      <BillsCard bills={data.bills} />
      <ReviewCard
        queue={data.review}
        count={data.reviewCount}
        categories={categories}
        onReview={handleReview}
      />
      <MonthCard month={data.month} />
    </div>
  );
}