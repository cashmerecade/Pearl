import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Download, FileUp, LogOut, ShieldCheck, Tag, Trash2, Users } from "lucide-react";
import PageTitle from "@/components/pearl/PageTitle";
import CategorySheet from "@/components/settings/CategorySheet";
import DataSheet from "@/components/settings/DataSheet";
import FriendsSheet from "@/components/settings/FriendsSheet";
import Row from "@/components/settings/Row";
import UploadSheet from "@/components/settings/UploadSheet";
import { useAuth } from "@/lib/AuthContext";
import { listAccounts, listCategories, listFriends } from "@/lib/server-fns";
import { plaidMode } from "@/lib/plaid-fns";
import { listUploads } from "@/lib/statement-fns";

export const Route = createFileRoute("/_authed/settings")({
  loader: async () => {
    const [categories, uploads, friends, accountData, mode] = await Promise.all([
      listCategories(),
      listUploads(),
      listFriends(),
      listAccounts(),
      plaidMode(),
    ]);
    return { categories, uploads, friends, accounts: accountData.accounts, sandbox: Boolean(mode?.sandbox) };
  },
  head: () => ({ meta: [{ title: "Settings · Pearl" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, logout } = useAuth();
  const data = Route.useLoaderData();
  const [sheet, setSheet] = useState(null);

  const name = user?.full_name || user?.email || "Your account";
  const email = user?.email || "";

  return (
    <div className="space-y-4">
      <PageTitle eyebrow="Your space" title="Settings" subtitle="Categories, uploads, privacy and security." />

      <section className="pearl-card flex items-center gap-3 p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4D6E2] text-[13px] font-medium text-[#4A4137]">
          {name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-[#262320]">{name}</p>
          <p className="truncate text-[11.5px] text-[#A89C8B]">{email} · private account</p>
        </div>
      </section>

      <section>
        <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Money setup</h2>
        <div className="pearl-card overflow-hidden p-0">
          <Row
            icon={Tag}
            label="Categories"
            value={`${data.categories.length}`}
            onClick={() => setSheet("categories")}
          />
          <Row
            icon={FileUp}
            label="Statements & uploads"
            value={data.uploads.length ? `${data.uploads.length}` : ""}
            onClick={() => setSheet("uploads")}
            last
          />
        </div>
      </section>

      <section>
        <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Privacy</h2>
        <div className="pearl-card overflow-hidden p-0">
          <Row
            icon={Users}
            label="Friends"
            value={
              data.friends.sharing
                ? "Sharing goals"
                : data.friends.friends.length
                  ? `${data.friends.friends.length}`
                  : "Off"
            }
            onClick={() => setSheet("friends")}
          />
          <Row icon={Download} label="Export my data" onClick={() => setSheet("export")} />
          <Row icon={Trash2} label="Delete my data" onClick={() => setSheet("delete")} danger last />
        </div>
      </section>

      <section>
        <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Security</h2>
        <div className="pearl-card overflow-hidden p-0">
          <Link to="/mfa" className="press flex items-center gap-3 border-b border-[#4A3E30]/8 px-4 py-3.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9DEE9]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#5F6E58]" strokeWidth={1.7} />
            </span>
            <span className="flex-1">
              <span className="block text-[13.5px] text-[#262320]">Two-factor authentication</span>
              <span className="block text-[11px] text-[#A89C8B]">Add a second step when you sign in</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#C0B4A3]" strokeWidth={1.6} />
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="press flex w-full items-center gap-3 px-4 py-3.5 text-left"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7DBE6]">
              <LogOut className="h-3.5 w-3.5 text-[#6B6156]" strokeWidth={1.7} />
            </span>
            <span className="text-[13.5px] text-[#262320]">Sign out</span>
          </button>
        </div>
      </section>

      {data.sandbox ? (
        <section>
          <h2 className="mb-2 px-1 text-[10px] uppercase tracking-[0.18em] text-[#A89C8B]">Developer</h2>
          <div className="pearl-card p-4">
            <p className="text-[11.5px] leading-relaxed text-[#8A8378]">
              Plaid sandbox mode — bank logins use Plaid's test credentials only. Switch PLAID_ENV to production once
              your live keys are approved.
            </p>
          </div>
        </section>
      ) : null}

      <p className="px-1 pt-2 text-center text-[10.5px] text-[#BEB2A1]">Pearl · your data stays yours</p>

      <CategorySheet
        open={sheet === "categories"}
        onClose={() => setSheet(null)}
        categories={data.categories}
      />
      <UploadSheet
        open={sheet === "uploads"}
        onClose={() => setSheet(null)}
        accounts={data.accounts}
      />
      <FriendsSheet open={sheet === "friends"} onClose={() => setSheet(null)} friends={data.friends} />
      {sheet === "export" ? <DataSheet kind="export" onClose={() => setSheet(null)} /> : null}
      {sheet === "delete" ? <DataSheet kind="delete" onClose={() => setSheet(null)} /> : null}
    </div>
  );
}