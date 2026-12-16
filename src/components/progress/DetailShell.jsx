import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export default function DetailShell({ title, subtitle, children }) {
  return (
    <div className="space-y-4">
      <Link to="/progress" className="press inline-flex items-center gap-1.5 text-[12.5px] text-[#8A8378]">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
        Progress
      </Link>
      <div>
        <h1 className="text-[27px] font-semibold leading-tight tracking-[-0.035em] text-[#262320]">{title}</h1>
        {subtitle ? <p className="mt-1.5 text-[13px] leading-relaxed text-[#8A8378]">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}