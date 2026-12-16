import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import Sheet from "@/components/pearl/Sheet";
import { deleteAllData, exportData } from "@/lib/statement-fns";

export default function DataSheet({ kind, onClose }) {
  const router = useRouter();
  const exportAll = useServerFn(exportData);
  const erase = useServerFn(deleteAllData);
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const { csv, filename } = await exportAll();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Export downloaded");
      onClose();
    } catch (error) {
      toast.error(error?.message || "Couldn't build that export");
    } finally {
      setBusy(false);
    }
  };

  const destroy = async () => {
    setBusy(true);
    try {
      await erase();
      await router.invalidate();
      toast.success("Your data is deleted");
      onClose();
    } catch (error) {
      toast.error(error?.message || "Couldn't delete your data");
    } finally {
      setBusy(false);
    }
  };

  if (kind === "export") {
    return (
      <Sheet
        open
        onClose={onClose}
        title="Export my data"
        description="A CSV of every transaction, account and bill you've added."
      >
        <button
          type="button"
          onClick={download}
          disabled={busy}
          className="press w-full rounded-full bg-[#C1A9BD] py-3 text-[13.5px] font-medium text-[#2A2621] disabled:opacity-50"
        >
          {busy ? "Preparing…" : "Download CSV"}
        </button>
      </Sheet>
    );
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Delete my data"
      description="Every account, transaction, bill and goal is removed for good. Your login stays."
    >
      <button
        type="button"
        onClick={destroy}
        disabled={busy}
        className="press w-full rounded-full bg-[#B4735A] py-3 text-[13.5px] font-medium text-[#FBF8F3] disabled:opacity-50"
      >
        {busy ? "Deleting…" : "Delete everything"}
      </button>
    </Sheet>
  );
}