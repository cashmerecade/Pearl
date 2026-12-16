import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function Ring({ value, max, size = 212, stroke = 9, children, className }) {
  const target = Math.max(0, Math.min(1, value / (max || 1)));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setProgress(target));
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={cn("relative", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="pearl-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8A6F87" />
            <stop offset="100%" stopColor="#C1A9BD" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(124,102,121,0.10)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#pearl-ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          style={{ transition: "stroke-dashoffset 1.15s cubic-bezier(.22,.9,.28,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">{children}</div>
    </div>
  );
}