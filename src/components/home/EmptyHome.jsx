import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import AccountSheet from "@/components/accounts/AccountSheet";
import BankLink from "@/components/accounts/BankLink";
import UploadSheet from "@/components/settings/UploadSheet";
import { loadSampleData } from "@/lib/statement-fns";
import { toast } from "sonner";

export default function EmptyHome({ accounts }) {
  const router = useRouter();
  const seed = useServerFn(loadSampleData);
  const [accountOpen, setAccountOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadSample = async () => {
    setBusy(true);
    const res = await seed();
    setBusy(false);
    if (res?.ok) {
      router.invalidate();
      toast.success("Sample month loaded");
    } else {
      toast.error(res?.message || "Couldn't load sample data");
    }
  };

  return (
    <div className="space-y-4">
      <div className="pt-6">
        <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#A89C8B]">Welcome to Pearl</p>
        <h1 className="mt-2 text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#262320]">
          Let's start with one account
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#8A8378]">
          Link your bank, add a balance, or upload a statement and Pearl sorts the charges for you.
        </p>
      </div>

      <div className="pearl-card p-5">
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="press flex w-full items-center gap-3 rounded-2xl bg-[#C1A9BD] px-5 py-3.5 text-left"
        >
          <Plus className="h-4 w-4 text-[#2A2621]" strokeWidth={1.8} />
          <span className="text-[13.5px] font-medium text-[#2A2621]">Add an account</span>
        </button>
        {accounts.length ? (
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="press mt-2 w-full rounded-2xl border border-[#4A3E30]/12 bg-white/70 px-5 py-3.5 text-[13.5px] font-medium text-[#3A342C]"
          >
            Upload a statement
          </button>
        ) : null}
        <button
          type="button"
          onClick={loadSample}
          disabled={busy}
          className="press mt-2 w-full rounded-2xl px-5 py-3 text-[12.5px] text-[#8A8378] disabled:opacity-50"
        >
          {busy ? "Loading…" : "Or look around with a sample month"}
        </button>
      </div>

      <BankLink />

      <p className="px-1 text-[11.5px] leading-relaxed text-[#A89C8B]">
        Everything you add stays private to your account. Transfers and card payments never count as spending.
      </p>

      <AccountSheet open={accountOpen} onClose={() => setAccountOpen(false)} />
      <UploadSheet open={uploadOpen} onClose={() => setUploadOpen(false)} accounts={accounts} />
    </div>
  );
}