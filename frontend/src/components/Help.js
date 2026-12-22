"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import Berang from "./Berang";

const STEPS = [
  { target: "composer", title: "Tulis tugasmu", text: "Isi nama dan deskripsi, lalu pilih tenggat dan ukuran planetnya.", berang: { pose: "hold", hold: "pencil", eyes: "happy" } },
  { target: "list", title: "Klik planetnya", text: "Kalau tugas selesai, klik planetnya untuk menancapkan bendera. Tombol di kanan untuk fokus, edit, dan hapus.", berang: { pose: "hold", hold: "flag", eyes: "wink" } },
  { target: "flight", title: "Lihat si berang naik", text: "Satu tugas beres, satu tingkat lebih dekat ke bulan. Coba colek juga.", berang: { pose: "cheer", eyes: "happy" } },
  { target: "tools", title: "Cari dan saring", text: "Ketik nama tugas untuk mencari, atau ganti ke tampilan galaksi.", berang: { pose: "think", hold: "lens", goggles: "up" } },
  { target: "rank", title: "Kumpulkan bintang", text: "Tugas selesai memberi bintang. Buka buku log untuk melihat pangkat dan streak.", berang: { pose: "hold", hold: "star", eyes: "wow" } },
];

const typing = (element) => element.matches?.("input, textarea, select, [contenteditable]");

export default function Help() {
  const pathname = usePathname();
  const router = useRouter();
  const [step, setStep] = useState(null);

  function start() {
    play("pop");
    document.documentElement.dataset.helped = "1";
    localStorage.setItem("berangkat.helped", "1");
    if (pathname !== "/tugas") router.push("/tugas");
    setStep(0);
  }

  useEffect(() => {
    const onKey = (event) => event.key === "?" && !typing(event.target) && document.getElementById("help-button")?.click();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  if (step !== null && pathname === "/tugas") {
    return <Tour step={step} onStep={(next) => { play("pop"); setStep(next); }} />;
  }

  return (
    <button id="help-button" type="button" onClick={start} aria-label="Cara pakai" className="help-button group">
      <span className="help-hint">Bingung? Klik aku</span>
      <span className="absolute inset-0 overflow-hidden rounded-full border-4 border-surface bg-jet">
        <Berang crop="bust" pose="wave" waving gear="headset" goggles="none" className="absolute top-1.5 left-1 w-15 transition-transform duration-300 group-hover:-translate-y-1" />
      </span>
      <span className="absolute -top-1 -right-1 grid size-7 place-items-center rounded-full bg-navy font-display text-lg text-white">?</span>
    </button>
  );
}

function Tour({ step, onStep }) {
  const spot = useRef(null);
  const card = useRef(null);
  const { target, title, text, berang } = STEPS[step];
  const last = step === STEPS.length - 1;

  // Menempelkan sorotan dan kartu ke elemen sasaran, juga saat halaman digeser atau diubah ukurannya.
  useEffect(() => {
    let frame;
    let scrolled = false;

    function place() {
      frame = requestAnimationFrame(place);
      const element = document.querySelector(`[data-tour="${target}"]`);
      if (!element || !spot.current) return;
      if (!scrolled) {
        scrolled = true;
        element.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      const box = element.getBoundingClientRect();
      const pad = 10;
      const top = Math.max(8, box.top - pad);
      const bottom = Math.min(innerHeight - 8, box.bottom + pad);
      const left = Math.max(8, box.left - pad);
      const right = Math.min(innerWidth - 8, box.right + pad);
      Object.assign(spot.current.style, { top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${bottom - top}px`, opacity: 1 });

      const { offsetWidth: w, offsetHeight: h } = card.current;
      const gap = 18;
      let x = Math.min(Math.max(16, (left + right - w) / 2), innerWidth - w - 16);
      let y = bottom + gap + 56;
      if (y + h > innerHeight - 12) y = top - gap - h;
      if (y < 60) {
        // Sasaran terlalu tinggi: taruh kartu di sampingnya, atau di bawah layar kalau sempit.
        y = innerHeight - h - 24;
        if (right + gap + w < innerWidth) [x, y] = [right + gap, (innerHeight - h) / 2];
      }
      Object.assign(card.current.style, { left: `${x}px`, top: `${y}px`, opacity: 1 });
    }

    place();
    return () => cancelAnimationFrame(frame);
  }, [target]);

  useEffect(() => {
    card.current.querySelector("[data-next]").focus({ preventScroll: true });
  }, [step]);

  function onKeyDown(event) {
    if (event.key === "Escape") onStep(null);
    if (event.key === "ArrowRight" && !last) onStep(step + 1);
    if (event.key === "ArrowLeft" && step > 0) onStep(step - 1);
    if (event.key === "Tab") {
      const buttons = [...card.current.querySelectorAll("button")];
      const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
      }
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="tour-title" onKeyDown={onKeyDown} className="fixed inset-0 z-50">
      <div ref={spot} className="tour-spot" />
      <div ref={card} className="tour-card">
        <Berang {...berang} className="tour-berang" />
        <div className="relative rounded-3xl bg-surface p-5 text-ink">
          <h2 id="tour-title" className="font-display text-2xl">{title}</h2>
          <p className="mt-1 text-muted">{text}</p>
          <div className="mt-4 flex items-center gap-2">
            <span className="mr-auto flex gap-1.5" aria-label={`Langkah ${step + 1} dari ${STEPS.length}`}>
              {STEPS.map(({ target: key }, i) => (
                <i key={key} className={`h-2.5 rounded-full transition-all ${i === step ? "w-6 bg-jet" : "w-2.5 bg-line"}`} />
              ))}
            </span>
            {!last && (
              <button type="button" onClick={() => onStep(null)} className="rounded-full px-3 py-2 text-muted hover:text-ink">
                Lewati
              </button>
            )}
            <button type="button" data-next onClick={() => onStep(last ? null : step + 1)} className="btn bg-jet px-5 py-2 text-navy">
              {last ? "Siap!" : "Lanjut"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
