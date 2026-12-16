import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  ink: "linear-gradient(90deg,#B79EB4,#8A6F87)",
  sand: "linear-gradient(90deg,#D9C6D7,#C1A9BD)",
  clay: "linear-gradient(90deg,#D3A6A0,#B4735A)",
};

export default function Bar({ value, max = 100, delay = 0, tone = "ink", height = 6, className }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setWidth(pct), 90 + delay);
    return () => clearTimeout(id);
  }, [pct, delay]);

  return (
    <div
      className={cn("w-full overflow-hidden rounded-full", className)}
      style={{ height, background: "rgba(124,102,121,0.12)" }}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${width}%`,
          background: TONES[tone] || TONES.ink,
          transition: "width 1s cubic-bezier(.22,.9,.28,1)",
        }}
      />
    </div>
  );
}