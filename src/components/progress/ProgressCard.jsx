import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import Bar from "@/components/pearl/Bar";
import CountUp from "@/components/pearl/CountUp";
import { money } from "@/lib/format";

export default function ProgressCard({ to, title, value, max, display, caption, footer, tone = "ink", delay = 0 }) {
  return (
    <Link to={to} className="press pearl-card block p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#A89C8B]">{title}</h2>
        <ChevronRight className="h-4 w-4 text-[#C1A9BD]" strokeWidth={1.6} />
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="num text-[26px] font-medium leading-none tracking-[-0.03em] text-[#262320]">
          {display ?? <CountUp value={value} format={(v) => money(v)} duration={1000} />}
        </span>
        {caption ? <span className="text-[12px] text-[#8A8378]">{caption}</span> : null}
      </div>
      <div className="mt-4">
        <Bar value={value} max={max} delay={delay} tone={tone} height={5} />
      </div>
      {footer ? <p className="mt-3 text-[11.5px] leading-relaxed text-[#8A8378]">{footer}</p> : null}
    </Link>
  );
}