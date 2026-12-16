import Bar from "@/components/pearl/Bar";
import TrendChart from "@/components/pearl/TrendChart";
import { money } from "@/lib/format";

export default function BudgetDetail({ budgets, history }) {
  const left = Math.max(budgets.limit - budgets.spent, 0);
  const rows = budgets.categories.filter((c) => c.spent > 0 || c.limit > 0);

  return (
    <>
      <section className="pearl-card p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Left this month</span>
          <span className="num text-[12px] text-[#8A8378]">{money(budgets.spent)} spent</span>
        </div>
        <p className="num mt-2 text-[34px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
          {money(budgets.limit ? left : budgets.spent)}
        </p>
        <div className="mt-4">
          <Bar value={budgets.spent} max={budgets.limit || 1} height={6} />
        </div>
        <p className="mt-3 text-[11.5px] text-[#8A8378]">
          {budgets.limit ? `of ${money(budgets.limit)} planned` : "Set limits in Settings to plan a month."}
        </p>
      </section>

      <section className="pearl-card p-6">
        <h2 className="text-[14px] font-medium text-[#262320]">Categories</h2>
        {rows.length ? (
          <ul className="mt-4 space-y-4">
            {rows.map((category, index) => {
              const used = category.limit ? Math.round((category.spent / category.limit) * 100) : 0;
              return (
                <li key={category.id || category.name}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] text-[#3A342C]">{category.name}</span>
                    <span className="num text-[11.5px] text-[#8A8378]">
                      {money(category.spent)}
                      {category.limit ? ` of ${money(category.limit)}` : ""}
                    </span>
                  </div>
                  <div className="mt-2">
                    <Bar
                      value={category.spent}
                      max={category.limit || category.spent || 1}
                      height={4}
                      delay={index * 70}
                      tone={used >= 88 ? "clay" : "ink"}
                    />
                  </div>
                  {used >= 88 && category.limit ? (
                    <p className="mt-1.5 text-[10.5px] text-[#B47D66]">Close to the limit — {used}% used</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[12.5px] text-[#8A8378]">No spending sorted this month yet.</p>
        )}
      </section>

      <section className="pearl-card p-6">
        <h2 className="text-[14px] font-medium text-[#262320]">Spending history</h2>
        {history.length > 1 ? (
          <div className="mt-4">
            <TrendChart data={history} height={140} />
          </div>
        ) : (
          <p className="mt-2 text-[12px] leading-relaxed text-[#8A8378]">
            History fills in as you add months of statements.
          </p>
        )}
      </section>
    </>
  );
}