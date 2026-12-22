// Posisi (persen), ukuran (px), dan jeda kedip. Ditulis tetap supaya server dan browser sama.
const STARS = [
  [6, 12, 3, 0], [14, 34, 2, 1.2], [21, 8, 4, 0.5], [28, 56, 2, 2.1], [33, 22, 3, 1.6], [39, 72, 2, 0.3],
  [44, 14, 2, 1.9], [52, 38, 3, 0.8], [58, 6, 4, 2.4], [63, 62, 2, 0.2], [69, 26, 3, 1.4], [74, 82, 2, 2.7],
  [79, 12, 2, 0.6], [84, 46, 4, 1.1], [91, 20, 3, 2.2], [95, 68, 2, 0.9], [9, 78, 3, 1.7], [18, 92, 2, 0.4],
  [48, 90, 3, 2.5], [88, 92, 2, 1.3],
];

export default function Starfield({ className = "" }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {STARS.map(([x, y, size, delay]) => (
        <span
          key={`${x}-${y}`}
          className="twinkle absolute rounded-full bg-white"
          style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `-${delay}s` }}
        />
      ))}
    </div>
  );
}
