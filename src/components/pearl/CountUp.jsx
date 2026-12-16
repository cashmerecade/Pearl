import { useEffect, useState } from "react";

export default function CountUp({ value = 0, format = (v) => Math.round(v), duration = 900, className }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let frame;
    let start;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(value * eased);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span className={className}>{format(shown)}</span>;
}