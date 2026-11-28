// Logo: the CinePod mark (a person's silhouette in a bubble pod, watching a glowing screen) + optional wordmark.
import { useId } from 'react';

export function LogoMark({ size = 30 }) {
  // Unique ids so several logos on one page don't share gradients/clip paths.
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`scr${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd27a" /><stop offset="1" stopColor="#ff6b3d" />
        </linearGradient>
        <radialGradient id={`glow${id}`} cx="0.5" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#ff8a5c" stopOpacity="0.55" /><stop offset="1" stopColor="#2a2160" />
        </radialGradient>
        <clipPath id={`pod${id}`}><circle cx="32" cy="29" r="24" /></clipPath>
      </defs>
      <path d="M26 52 L38 52 L42 61 L22 61 Z" fill="#3fe0d0" />
      <circle cx="32" cy="29" r="24" fill={`url(#glow${id})`} />
      <g clipPath={`url(#pod${id})`}>
        <rect x="13" y="11" width="38" height="24" rx="3" fill={`url(#scr${id})`} />
        <circle cx="32" cy="31" r="7" fill="#0b0920" />
        <rect x="28.5" y="34" width="7" height="8" fill="#0b0920" />
        <path d="M13 58 C13 46 19 41.5 27 41 L37 41 C45 41.5 51 46 51 58 Z" fill="#0b0920" />
      </g>
      <circle cx="32" cy="29" r="24" fill="none" stroke="#3fe0d0" strokeWidth="3.5" />
      <path d="M16.5 18 A18 18 0 0 1 25 9.8" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ size = 36 }) {
  return (
    <span className="brand">
      <LogoMark size={size} />
      <span>Cine<b>Pod</b></span>
    </span>
  );
}
