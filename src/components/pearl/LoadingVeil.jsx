import { useEffect, useState } from "react";
import OysterLoader from "@/components/pearl/OysterLoader";

export default function LoadingVeil({ show, label = "Opening…" }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) {
      setVisible(false);
      return undefined;
    }
    const timer = setTimeout(() => setVisible(true), 220);
    return () => clearTimeout(timer);
  }, [show]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center">
      <div className="pearl-card flex h-[104px] w-[104px] items-center justify-center rounded-full">
        <OysterLoader label={label} size={40} />
      </div>
    </div>
  );
}