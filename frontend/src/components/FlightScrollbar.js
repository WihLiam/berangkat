"use client";

import { useEffect, useRef, useState } from "react";
import Berang from "./Berang";

/**
 * Scrollbar kustom: si berang terbang di jalurnya dan bisa diseret. Hanya tampil untuk mouse
 * (diatur di CSS); di layar sentuh scroll bawaan tetap dipakai.
 */
export default function FlightScrollbar() {
  const track = useRef(null);
  const thumb = useRef(null);
  const [flying, setFlying] = useState(null); // "up", "down", atau null saat diam

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.scrollbar = "custom";
    let last = window.scrollY;
    let idle;

    function sync() {
      const max = root.scrollHeight - innerHeight;
      track.current.hidden = max < 8;
      if (max < 8) return;
      thumb.current.style.setProperty("--at", Math.min(1, Math.max(0, window.scrollY / max)));
      if (window.scrollY !== last) {
        setFlying(window.scrollY > last ? "down" : "up");
        last = window.scrollY;
        clearTimeout(idle);
        idle = setTimeout(() => setFlying(null), 260);
      }
    }

    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    return () => {
      clearTimeout(idle);
      observer.disconnect();
      removeEventListener("scroll", sync);
      removeEventListener("resize", sync);
      delete root.dataset.scrollbar;
    };
  }, []);

  function scrollToPointer(event) {
    const box = track.current.getBoundingClientRect();
    const ratio = (event.clientY - box.top - 28) / (box.height - 56);
    window.scrollTo(0, ratio * (document.documentElement.scrollHeight - innerHeight));
  }

  return (
    <div
      ref={track}
      hidden
      aria-hidden="true"
      className="flight-scrollbar"
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        scrollToPointer(event);
      }}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && scrollToPointer(event)}
    >
      <div ref={thumb} className="flight-scrollbar-thumb" data-fly={flying}>
        <Berang still pose={flying ? "dive" : "stand"} eyes={flying ? "fast" : "open"} gear={flying ? undefined : "helmet"} flames={Boolean(flying)} />
      </div>
    </div>
  );
}
