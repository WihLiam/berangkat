import { useId } from "react";

// Warna terang dan gelap. Prioritas menentukan kelompok warnanya, `seed` memilih variasinya.
const PALETTE = {
  rendah: [["#8ed0d2", "#4b93a1"], ["#a9c1e8", "#6381bb"], ["#aedbaa", "#66a075"]],
  normal: [["#a095ec", "#5c4fb3"], ["#e39acd", "#a3528a"], ["#7eb2f5", "#3b6cc0"]],
  tinggi: [["#ffa95f", "#d9531f"], ["#ff9079", "#bd3734"], ["#ffcf5f", "#dd8322"]],
};

const FEATURES = [
  // Kawah
  (dark) => (
    <g fill={dark} opacity="0.55">
      <circle cx="-14" cy="-14" r="10" />
      <circle cx="12" cy="6" r="7" />
      <circle cx="-10" cy="20" r="5" />
      <circle cx="18" cy="-20" r="4" />
    </g>
  ),
  // Sabuk gas
  (dark) => (
    <g fill="none" stroke={dark} strokeLinecap="round" opacity="0.5">
      <path d="M-48 -18Q0 -4 48 -18" strokeWidth="8" />
      <path d="M-48 4Q0 18 48 4" strokeWidth="12" />
      <path d="M-48 27Q0 40 48 27" strokeWidth="5" />
    </g>
  ),
  // Benua
  (dark) => (
    <g fill={dark} opacity="0.55">
      <path d="M-36 -20C-26 -38 -6 -34 -8 -20C-9 -10 -22 -12 -24 -2C-28 6 -42 -4 -36 -20Z" />
      <path d="M2 4C14 -6 32 0 28 14C24 28 8 30 4 22C0 16 -6 12 2 4Z" />
    </g>
  ),
];

/** Planet bergambar. `done` menancapkan bendera di puncaknya. */
export default function Planet({ seed = 0, priority = "normal", done = false, className = "" }) {
  const id = useId();
  const [light, dark] = PALETTE[priority][seed % 3];
  const ringed = priority === "tinggi";

  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true" className={`planet overflow-visible ${className}`} data-done={done || undefined}>
      <clipPath id={id}>
        <circle r="44" />
      </clipPath>
      <g className="planet-flag">
        <path d="M0 -40V-82" stroke="#a9b1c9" strokeWidth="4" strokeLinecap="round" />
        <path d="M2 -82L32 -72L2 -61Z" fill="#f98f38" />
      </g>
      {ringed && <ellipse rx="62" ry="16" fill="none" stroke="#e0b878" strokeWidth="6" transform="rotate(-14)" />}
      <g clipPath={`url(#${id})`}>
        <circle r="44" fill={dark} />
        <circle cx="-8" cy="-7" r="44" fill={light} />
        {FEATURES[Math.floor(seed / 3) % 3](dark)}
        <ellipse cx="-20" cy="-26" rx="12" ry="7" fill="#fff" opacity="0.35" transform="rotate(-38 -20 -26)" />
      </g>
      {ringed && (
        <ellipse
          rx="62"
          ry="16"
          fill="none"
          stroke="#ffe3b0"
          strokeWidth="6"
          transform="rotate(-14)"
          pathLength="100"
          strokeDasharray="56 44"
          strokeDashoffset="3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
