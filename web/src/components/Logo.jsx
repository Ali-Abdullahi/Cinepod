// Logo: the CinePod mark (gold "pod" circle with a play triangle) + optional wordmark.
export function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#e8b04a" />
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="#1b1306" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M13 10.5 L22 16 L13 21.5 Z" fill="#1b1306" />
    </svg>
  );
}

export default function Logo({ size = 28 }) {
  return (
    <span className="brand">
      <LogoMark size={size} />
      CinePod
    </span>
  );
}
