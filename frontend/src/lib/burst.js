const COLORS = ["#f98f38", "#ffd65c", "#8f83e0", "#7fc4c9", "#ff7d66", "#ffffff"];
const STAR = "M12 1.8l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.4l-6.4 3.7 1.6-7.1L1.8 9.2 9 8.4z";

/** Semburan bintang dari satu titik layar. */
export function burst(x, y, count = 16) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  for (let i = 0; i < count; i++) {
    const star = document.createElement("div");
    const size = 10 + Math.random() * 16;
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const reach = 60 + Math.random() * 110;
    star.style.cssText = `position:fixed;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;pointer-events:none;z-index:60`;
    star.innerHTML = `<svg viewBox="0 0 24 24" fill="${COLORS[i % COLORS.length]}"><path d="${STAR}"/></svg>`;
    // Dialog yang terbuka berada di lapisan teratas, jadi bintangnya harus ikut di dalamnya.
    (document.querySelector("dialog[open]") ?? document.body).append(star);
    star
      .animate(
        [
          { transform: "scale(0)" },
          { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px) scale(1) rotate(120deg)`, offset: 0.45 },
          { transform: `translate(${Math.cos(angle) * reach * 1.15}px, ${Math.sin(angle) * reach + 90}px) scale(0) rotate(300deg)` },
        ],
        { duration: 800 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.4,1)" },
      )
      .finished.then(() => star.remove());
  }
}

export function burstFrom(element, count) {
  const box = element.getBoundingClientRect();
  burst(box.left + box.width / 2, box.top + box.height / 2, count);
}

/** Perayaan besar: beberapa semburan di seluruh layar. */
export function celebrate() {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.15 + Math.random() * 0.5), 18), i * 170);
  }
}
