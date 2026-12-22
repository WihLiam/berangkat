"use client";

import { useEffect, useState } from "react";
import { play } from "./sound";

const LINES = ["Siap lepas landas!", "Hei, geli!", "Satu tugas kecil dulu, yuk.", "Jangan lupa minum.", "Bulan masih jauh, gas!", "Kamu pasti bisa."];

/** Si berang yang bisa dicolek: mengembalikan kalimat, hitungan colekan, dan pemicunya. */
export function useChatter() {
  const [pokes, setPokes] = useState(0);
  const [talking, setTalking] = useState(false);

  useEffect(() => {
    if (!talking) return;
    const timer = setTimeout(() => setTalking(false), 2200);
    return () => clearTimeout(timer);
  }, [talking, pokes]);

  function poke() {
    setPokes(pokes + 1);
    setTalking(true);
    play("boost");
  }

  return { line: talking ? LINES[(pokes - 1) % LINES.length] : null, pokes, poke };
}
