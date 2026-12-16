import { LOGO_URL } from "@/lib/brand";
import { cn } from "@/lib/utils";

export default function PearlMark({ size = 32, className }) {
  return (
    <img
      src={LOGO_URL}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("shrink-0 select-none object-contain", className)}
      draggable={false}
    />
  );
}