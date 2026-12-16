import { Link } from "@tanstack/react-router";
import { ChevronRight, TrendingUp } from "lucide-react";
import { money2 } from "@/lib/format";

export default function SubscriptionAlert({ increases }) {
  if (!increases?.length) return null;
  const first = increases[0];
  const extra = increases.length - 1;

  return (
    <Link
      to="/subscriptions"
      className="press pearl-card flex w-full items-center gap-3 border-[#C08B6F]/25 bg-[#F7EDE7]/70 p-4 text-left"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0DDD3]">
        <TrendingUp className="h-4 w-4 text-[#B4735A]" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-[#3A342C]">
          {first.name} went up {money2(first.increase)}
        </span>
        <span className="block truncate text-[11.5px] text-[#A0705A]">
          {extra > 0 ? `${extra} more subscription${extra === 1 ? "" : "s"} changed price` : "See what changed before the next charge"}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#C0A08F]" strokeWidth={1.6} />
    </Link>
  );
}