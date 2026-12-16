import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { FileUp } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Sheet from "@/components/pearl/Sheet";
import { importStatement } from "@/lib/statement-fns";
import { cn } from "@/lib/utils";

export default function UploadSheet({ open, onClose, accounts }) {
  const router = useRouter();
  const runImport = useServerFn(importStatement);
  const [file, setFile] = useState(null);
  const [accountId, setAccountId] = useState(accounts[0]?.id || "");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (open) {
      setFile(null);
      setResult(null);
      setAccountId(accounts[0]?.id || "");
    }
  }, [open, accounts]);

  const submit = async () => {
    if (!file || !accountId) {
      toast.error("Choose a file and an account");
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const isPdf = file.name.toLowerCase().endsWith(".pdf");
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const res = await runImport({
        data: {
          file_uri,
          filename: file.name,
          account_id: accountId,
          file_type: isPdf ? "pdf" : "csv",
        },
      });
      setResult(res);
      if (res.ok) {
        router.invalidate();
        toast.success(`${res.imported} transactions added`);
      }
    } catch (error) {
      setResult({ ok: false, message: error?.message || "That upload didn't work" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Upload a statement"
      description="CSV or PDF from your bank. Pearl sorts each charge and flags anything it isn't sure about."
    >
      {accounts.length === 0 ? (
        <p className="rounded-2xl bg-white/60 px-4 py-3 text-[12.5px] leading-relaxed text-[#8A8378]">
          Add an account first, then upload its statement.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {accounts.map((account) => (
              <button
                key={account.id}
                type="button"
                onClick={() => setAccountId(account.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[12px] transition-colors",
                  accountId === account.id
                    ? "bg-[#C1A9BD] font-medium text-[#2A2621]"
                    : "border border-[#4A3E30]/10 bg-white/70 text-[#6B6156]",
                )}
              >
                {account.name}
              </button>
            ))}
          </div>

          <label className="press flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-[#4A3E30]/20 bg-white/50 px-5 py-7 text-center">
            <FileUp className="h-5 w-5 text-[#A89C8B]" strokeWidth={1.6} />
            <span className="mt-2 text-[13px] text-[#3A342C]">{file ? file.name : "Choose a statement file"}</span>
            <span className="mt-1 text-[11px] text-[#8A8378]">CSV or PDF · stored privately</span>
            <input
              type="file"
              accept=".csv,.pdf,text/csv,application/pdf"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
          </label>

          <button
            type="button"
            onClick={submit}
            disabled={busy || !file}
            className="press w-full rounded-full bg-[#C1A9BD] py-3 text-[13.5px] font-medium text-[#2A2621] disabled:opacity-40"
          >
            {busy ? "Reading your statement…" : "Import transactions"}
          </button>

          {result ? (
            <div
              className={cn(
                "rounded-2xl px-4 py-3 text-[12px] leading-relaxed",
                result.ok ? "bg-[#EAF0E7] text-[#4E5C46]" : "bg-[#F3E3EE] text-[#8E5A45]",
              )}
            >
              {result.ok
                ? `${result.imported} added · ${result.duplicates} duplicates skipped · ${result.needs_review} to review`
                : result.message}
            </div>
          ) : null}
        </div>
      )}
    </Sheet>
  );
}