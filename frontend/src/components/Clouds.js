// cx, cy, r tiap gumpalan awan dalam kanvas 1440 x 160
const PUFFS = [
  [20, 130, 80], [130, 120, 62], [235, 142, 72], [345, 122, 54], [450, 140, 76], [560, 112, 66],
  [670, 128, 84], [790, 108, 70], [900, 136, 78], [1005, 122, 56], [1110, 142, 74], [1215, 116, 62],
  [1320, 136, 80], [1425, 122, 72],
];

/** Kumpulan awan sewarna halaman, dipakai untuk menyambung langit ke isi di bawahnya. */
export default function Clouds({ className = "" }) {
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`pointer-events-none absolute -left-0.5 -bottom-px w-[calc(100%+4px)] max-w-none fill-sheet ${className}`}
    >
      {PUFFS.map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} />
      ))}
    </svg>
  );
}
