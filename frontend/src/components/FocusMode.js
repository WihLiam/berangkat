"use client";

import { Pause, Play, X } from "lucide-react";
import { useEffect, useState } from "react";
import { celebrate } from "@/lib/burst";
import { play } from "@/lib/sound";
import Berang from "./Berang";
import Modal from "./Modal";
import Planet from "./Planet";
import Starfield from "./Starfield";

const MINUTE = 60_000;

const clock = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
};

/** Timer fokus: si berang mengorbit planet tugas, satu putaran penuh sama dengan satu sesi. */
export default function FocusMode({ todo, onLog, onFinishTodo, onClose }) {
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(null); // sisa ms; null = belum mulai
  const [endAt, setEndAt] = useState(null); // null = berhenti atau dijeda

  const started = left !== null;
  const finished = left === 0;
  const total = minutes * MINUTE;
  const turn = started ? 1 - left / total : 0;

  // Sisa waktu dihitung dari jam, bukan dari jumlah detak, jadi tetap tepat saat tab di latar belakang.
  useEffect(() => {
    if (!endAt) return;
    const timer = setInterval(() => {
      const rest = Math.max(0, endAt - Date.now());
      setLeft(rest);
      if (rest > 0) return;
      setEndAt(null);
      onLog(minutes);
      play("win");
      celebrate();
    }, 250);
    return () => clearInterval(timer);
  }, [endAt, minutes, onLog]);

  useEffect(() => {
    if (!started) return;
    const title = document.title;
    document.title = `${clock(left)} ${todo.name}`;
    return () => {
      document.title = title;
    };
  }, [left, started, todo.name]);

  function toggle() {
    play("pop");
    if (endAt) return setEndAt(null);
    const rest = started ? left : total;
    setLeft(rest);
    setEndAt(Date.now() + rest);
  }

  function close() {
    const spent = started && !finished ? Math.floor((total - left) / MINUTE) : 0;
    if (spent > 0) onLog(spent);
    onClose();
  }

  return (
    <Modal label={`Fokus: ${todo.name}`} onClose={close} className="focus-mode">
      <Starfield />
      <button type="button" onClick={close} aria-label="Tutup mode fokus" className="absolute top-5 right-5 grid size-12 place-items-center rounded-full hover:bg-white/15">
        <X className="size-7" aria-hidden="true" />
      </button>

      <h2 className="relative max-w-[24ch] font-display text-3xl leading-tight wrap-anywhere sm:text-4xl">{todo.name}</h2>

      <div className="orbit">
        <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="100" cy="100" r="92" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />
          <circle cx="100" cy="100" r="92" fill="none" stroke="#f98f38" strokeWidth="3" pathLength="1" strokeDasharray={`${turn} 1`} />
        </svg>
        <div className="orbit-arm" style={{ rotate: `${turn * 360}deg` }}>
          <div className="orbit-berang">
            <Berang
              className="h-full"
              gear="headphones"
              goggles="none"
              pose={finished ? "cheer" : endAt ? "fly" : "stand"}
              eyes={finished ? "happy" : endAt ? "focus" : started ? "sleep" : "open"}
              flames={Boolean(endAt)}
            />
          </div>
        </div>
        <Planet seed={todo.id} priority={todo.priority} done={finished} className={`size-[34%] ${endAt ? "planet-spin" : ""}`} />
        <p className="absolute top-[70%] font-display text-5xl tabular-nums sm:text-6xl" role="timer">
          {clock(started ? left : total)}
        </p>
      </div>

      {finished ? (
        <div className="relative flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => { onFinishTodo(todo); onClose(); }} className="btn bg-jet text-navy">
            Tugas selesai
          </button>
          <button type="button" onClick={() => setLeft(null)} className="btn border border-white/40">
            Satu putaran lagi
          </button>
        </div>
      ) : (
        <div className="relative flex flex-wrap items-center justify-center gap-3">
          {!started &&
            [5, 15, 25, 50].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={minutes === value}
                onClick={() => { play("pop"); setMinutes(value); }}
                className="size-14 rounded-full border border-white/35 font-semibold tabular-nums hover:bg-white/15 aria-pressed:bg-white aria-pressed:text-navy"
              >
                {value}
              </button>
            ))}
          <button type="button" onClick={toggle} className="btn h-14 bg-jet px-7 text-navy">
            {endAt ? <Pause className="size-5 fill-current" aria-hidden="true" /> : <Play className="size-5 fill-current" aria-hidden="true" />}
            {endAt ? "Jeda" : started ? "Lanjut" : "Mulai fokus"}
          </button>
        </div>
      )}
    </Modal>
  );
}
