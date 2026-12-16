export default function Oyster({ size = 44, animated = false, className }) {
  return (
    <svg viewBox="0 0 80 68" width={size} height={size} className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="pearl-glow" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#E9DCE7" />
          <stop offset="72%" stopColor="#C1A9BD" />
          <stop offset="100%" stopColor="#8C6B87" />
        </radialGradient>
        <linearGradient id="shell-cream" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCF8F3" />
          <stop offset="65%" stopColor="#EFE6DC" />
          <stop offset="100%" stopColor="#DCCDBE" />
        </linearGradient>
      </defs>
      <path d="M8 41c2.5 14 15.5 22 32 22s29.5-8 32-22c-8 4.4-18 6.4-32 6.4S16 45.4 8 41Z" fill="url(#shell-cream)" stroke="#1E1918" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M24 46.5c1.5 6.2 4.5 10.6 8.5 13M40 47.4v12.8M56 46.5c-1.5 6.2-4.5 10.6-8.5 13" stroke="#1E1918" strokeWidth="0.8" opacity="0.3" strokeLinecap="round" />
      <g style={animated ? { transformOrigin: "40px 41px", animation: "pearlReveal 2.6s ease-in-out infinite" } : undefined}>
        <circle cx="40" cy="39" r="10.2" fill="url(#pearl-glow)" />
        <ellipse cx="36.2" cy="34.8" rx="3.1" ry="2.2" fill="#FFFFFF" opacity="0.72" transform="rotate(-22 36.2 34.8)" />
      </g>
      <g style={animated ? { transformOrigin: "40px 41px", animation: "oysterHinge 2.6s cubic-bezier(0.42, 0, 0.22, 1) infinite" } : { transform: "rotate(-26deg)", transformOrigin: "40px 41px" }}>
        <path d="M8 41C10 24 23.5 11 40 11s30 13 32 30c-8-4.2-18-6.2-32-6.2S16 36.8 8 41Z" fill="url(#shell-cream)" stroke="#1E1918" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M40 13.5v20M26.5 18 35 34M53.5 18 45 34M16 27l12 9.5M64 27 52 36.5" stroke="#1E1918" strokeWidth="0.8" opacity="0.26" strokeLinecap="round" />
      </g>
    </svg>
  );
}
