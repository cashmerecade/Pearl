export default function OysterLoader({ size = 84, label = "Opening…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <img
        src="/oyster-loader.gif"
        alt="Loading"
        width={size}
        height={size}
        className="object-contain select-none mix-blend-multiply"
        style={{ width: size, height: size }}
      />
      {label ? (
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#A89C8B]">
          {label}
        </p>
      ) : null}
    </div>
  );
}
