import { cn } from "@/lib/utils";

export default function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[30px] w-[52px] shrink-0 rounded-full transition-colors duration-300",
        checked ? "bg-[#A98CA6]" : "bg-[#E4D5E3]",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] h-6 w-6 rounded-full bg-white shadow-sm transition-all duration-300",
          checked ? "left-[25px]" : "left-[3px]",
        )}
      />
    </button>
  );
}