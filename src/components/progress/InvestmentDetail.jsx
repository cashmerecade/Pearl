import TrendChart from "@/components/pearl/TrendChart";
import { money } from "@/lib/format";

export default function InvestmentDetail({ investments, history }) {
  const contributedShare = investments.value > 0 ? (investments.contributed / investments.value) * 100 : 0;

  return (
    <>
      <section className="pearl-card p-6">
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Current value</span>
        <p className="num mt-2 text-[34px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
          {money(investments.value)}
        </p>

        <div className="mt-5 flex h-2 w-full overflow-hidden rounded-full bg-[#E7DBE6]">
          <div style={{ width: `${contributedShare}%`, background: "linear-gradient(90deg,#B79EB4,#8A6F87)" }} />
          <div style={{ width: `${100 - contributedShare}%`, background: "linear-gradient(90deg,#C9B0C6,#C1A9BD)" }} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8A6F87]" /> You put in
            </p>
            <p className="num mt-1 text-[15px] font-medium text-[#262320]">{money(investments.contributed)}</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.16em] text-[#A89C8B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C1A9BD]" /> Gained
            </p>
            <p className="num mt-1 text-[15px] font-medium text-[#262320]">{money(investments.gained)}</p>
          </div>
        </div>
      </section>

      <section className="pearl-card p-6">
        <h2 className="text-[14px] font-medium text-[#262320]">Value over time</h2>
        {history.length > 1 ? (
          <div className="mt-4">
            <TrendChart data={history} height={140} />
          </div>
        ) : (
          <p className="mt-2 text-[12px] leading-relaxed text-[#8A8378]">
            Pearl records your balances each day you visit, so this fills in over time.
          </p>
        )}
      </section>

      <section className="pearl-card p-6">
        <h2 className="text-[14px] font-medium text-[#262320]">Where it sits</h2>
        {investments.holdings.length ? (
          <ul className="mt-3 divide-y divide-[#4A3E30]/8">
            {investments.holdings.map((holding) => (
              <li key={holding.id} className="flex items-center justify-between py-2.5">
                <span className="text-[13px] text-[#3A342C]">{holding.name}</span>
                <span className="num text-[12.5px] text-[#262320]">{money(holding.value)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[12.5px] text-[#8A8378]">Add a brokerage or retirement account in Accounts.</p>
        )}
      </section>
    </>
  );
}