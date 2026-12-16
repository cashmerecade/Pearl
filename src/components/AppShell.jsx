import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  CalendarDays,
  Home as HomeIcon,
  Landmark,
  Settings as SettingsIcon,
  Target,
} from "lucide-react";
import LoadingVeil from "@/components/pearl/LoadingVeil";
import PearlMark from "@/components/pearl/PearlMark";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/progress", label: "Progress", icon: Target },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/accounts", label: "Accounts", icon: Landmark },
];

const QUICK = [
  { to: "/settings", label: "Settings", icon: SettingsIcon },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
];

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname.startsWith(to);
}

export default function AppShell({ children }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const { user, isLoadingAuth } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const displayName = user?.full_name || user?.email || "You";
  const initials =
    displayName
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "P";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen">
      <LoadingVeil show={isLoading || isLoadingAuth} />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-white/70 bg-white/40 px-7 py-9 backdrop-blur-2xl md:flex">
        <Link
          to="/"
          className="press inline-flex items-center gap-2 font-display text-[30px] leading-none text-[#262320]"
        >
          <PearlMark size={38} className="-ml-2" />
          Pearl
        </Link>
        <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-[#B0A493]">Calm money</p>
        <div className="mt-5 flex gap-1.5">
          {QUICK.map((item) => {
            const active = isActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "press flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] transition-colors",
                  active ? "bg-[#EFE3ED] font-medium text-[#3A2A38]" : "text-[#8A8378] hover:bg-white/50",
                )}
              >
                <item.icon className="tab-icon h-[14px] w-[14px]" data-active={active} strokeWidth={1.7} />
                {item.label}
              </Link>
            );
          })}
        </div>
        <nav className="mt-7 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = isActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "press flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] transition-colors",
                  active
                    ? "bg-[#EFE3ED] font-medium text-[#3A2A38] shadow-[0_8px_20px_-16px_rgba(124,102,121,0.6)]"
                    : "text-[#8A8378] hover:bg-white/50 hover:text-[#4A4137]",
                )}
              >
                <item.icon className="tab-icon h-[18px] w-[18px]" data-active={active} strokeWidth={1.6} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/60 p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E4D6E2] text-[12px] font-medium text-[#4A4137]">
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-[#262320]">{displayName}</span>
            <span className="block truncate text-[11px] text-[#A89C8B]">Private account</span>
          </span>
        </div>
      </aside>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all duration-300 md:hidden",
          scrolled ? "border-b border-white/70 bg-[#FBF8F3]/85 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link to="/" className="press flex items-center gap-1.5">
            <PearlMark size={32} className="-ml-1" />
            <span className="font-display text-[23px] leading-none text-[#262320]">Pearl</span>
          </Link>
          <div className="flex items-center">
            {QUICK.map((item) => {
              const active = isActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-label={item.label}
                  className={cn(
                    "press flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                    active ? "bg-[#EFE3ED] text-[#3A2A38]" : "text-[#6B6156]",
                  )}
                >
                  <item.icon className="tab-icon h-[18px] w-[18px]" data-active={active} strokeWidth={1.6} />
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <div className="md:pl-[260px]">
        <main className="mx-auto w-full max-w-[700px] px-5 pb-32 pt-20 md:px-8 md:pb-20 md:pt-12">
          <div key={pathname} className="rise">
            {children}
          </div>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-3 mb-3 rounded-[26px] border border-white/80 bg-[#FBF8F3]/88 px-1.5 py-1.5 shadow-[0_14px_44px_-18px_rgba(64,52,40,0.42)] backdrop-blur-2xl">
          <div className="flex items-center">
            {NAV.map((item) => {
              const active = isActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="press flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5"
                >
                  <item.icon className="tab-icon h-[20px] w-[20px]" data-active={active} strokeWidth={1.6} />
                  <span
                    className={cn(
                      "text-[9.5px] tracking-[0.01em] transition-colors",
                      active ? "font-medium text-[#8A6F87]" : "text-[#A89C8B]",
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}