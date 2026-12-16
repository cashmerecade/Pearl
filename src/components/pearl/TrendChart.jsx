import { Area, AreaChart, ResponsiveContainer, Tooltip } from "recharts";
import { money } from "@/lib/format";

export default function TrendChart({ data, xKey = "m", yKey = "v", height = 150 }) {
  return (
    <div>
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
            <defs>
              <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C1A9BD" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#C1A9BD" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Tooltip
              cursor={{ stroke: "rgba(124,102,121,0.22)" }}
              content={({ active, payload, label }) =>
                active && payload && payload.length ? (
                  <div className="rounded-xl border border-white/80 bg-white/95 px-3 py-1.5 text-[11.5px] shadow-lg">
                    <span className="text-[#A89C8B]">{label}</span>
                    <span className="num ml-2 font-medium text-[#262320]">{money(payload[0].value)}</span>
                  </div>
                ) : null
              }
            />
            <Area
              type="monotone"
              dataKey={yKey}
              stroke="#8A6F87"
              strokeWidth={1.9}
              fill="url(#trend-fill)"
              dot={false}
              activeDot={{ r: 3.5, fill: "#8A6F87", stroke: "none" }}
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-1 flex justify-between px-1 text-[9.5px] uppercase tracking-[0.14em] text-[#B0A493]">
        {data.map((point) => (
          <span key={point[xKey]}>{point[xKey]}</span>
        ))}
      </div>
    </div>
  );
}