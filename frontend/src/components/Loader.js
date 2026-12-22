"use client";

import { useState } from "react";
import Berang from "./Berang";
import Clouds from "./Clouds";

// [posisi kiri %, panjang svh, durasi detik, jeda detik]
const STREAKS = [
  [4, 22, 0.42, 0.1], [11, 34, 0.34, 0.3], [18, 18, 0.5, 0], [26, 40, 0.3, 0.22], [33, 26, 0.38, 0.05], [40, 16, 0.46, 0.33],
  [47, 30, 0.32, 0.14], [55, 20, 0.44, 0.27], [62, 38, 0.3, 0.08], [69, 24, 0.4, 0.36], [77, 32, 0.33, 0.18], [84, 18, 0.48, 0.02],
  [91, 42, 0.29, 0.25], [97, 24, 0.41, 0.12],
];

/**
 * Layar pembuka: si berang melesat makin cepat dari langit sore ke antariksa, lalu tirainya jatuh
 * dan halaman terlihat. Seluruh geraknya CSS, jadi tetap selesai sendiri walau JavaScript belum siap.
 */
export default function Loader() {
  const [gone, setGone] = useState(false);
  if (gone) return null;

  function finish() {
    setGone(true);
    document.documentElement.dataset.launched = "1";
    sessionStorage.setItem("berangkat.launched", "1");
  }

  return (
    <div
      className="loader"
      role="status"
      aria-label="Memuat Berangkat"
      onClick={finish}
      onAnimationEnd={(event) => event.target === event.currentTarget && finish()}
    >
      <Clouds className="bottom-[calc(100%-2px)]! h-[11vw] min-h-20 fill-[#15143a]!" />
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="loader-sky" />
        <div className="loader-streaks">
          {STREAKS.map(([left, length, duration, delay]) => (
            <i key={left} style={{ left: `${left}%`, height: `${length}svh`, animationDuration: `${duration}s`, animationDelay: `-${delay}s` }} />
          ))}
        </div>
        <Clouds className="loader-ground h-[14vw] min-h-24" />
        <div className="loader-berang">
          <Berang pose="fly" eyes="fast" flames className="h-[36svh]" />
        </div>
      </div>
    </div>
  );
}
