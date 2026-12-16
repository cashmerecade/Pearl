export default function PageTitle({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-7">
      {eyebrow ? (
        <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#A89C8B]">{eyebrow}</p>
      ) : null}
      <h1 className="mt-2 text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#262320] md:text-[34px]">
        {title}
      </h1>
      {subtitle ? <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-[#8A8378]">{subtitle}</p> : null}
    </div>
  );
}