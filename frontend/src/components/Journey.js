"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { burstFrom } from "@/lib/burst";
import { play } from "@/lib/sound";
import { useChatter } from "@/lib/useChatter";
import Berang from "./Berang";
import Clouds from "./Clouds";
import Navbar from "./Navbar";
import Planet from "./Planet";
import QuickAdd from "./QuickAdd";
import Signature from "./Signature";
import Starfield from "./Starfield";

// [mulai muncul, posisi kiri %, lebar px, kecepatan]
const PUFFS = [[0.01, 6, 230, 0.25], [0.04, 66, 300, 0.22], [0.08, 28, 180, 0.25], [0.11, 80, 220, 0.24], [0.14, 10, 280, 0.21]];

// Pose berganti mengikuti ketinggian. Batas atasnya nilai scroll 0 sampai 1.
const ACTS = [
  { until: 0.19, pose: "wave", eyes: "open", waving: true },
  { until: 0.67, pose: "hold", hold: "flag", eyes: "open" },
  { until: 0.9, pose: "fly", eyes: "open" },
  { until: Infinity, pose: "cheer", eyes: "happy", gear: "helmet" },
];

const SAMPLES = [
  { name: "Beli kopi", priority: "rendah", seed: 0 },
  { name: "Revisi slide", priority: "normal", seed: 3 },
  { name: "Kumpul laporan", priority: "tinggi", seed: 7 },
];

/**
 * Halaman awal sebagai satu penerbangan. Panggungnya menempel di layar dan scroll menjadi
 * ketinggian: semua benda bergerak turun, sehingga si berang terasa naik dari bumi ke bulan.
 */
export default function Journey() {
  const container = useRef(null);
  const stage = useRef(null);
  const [{ w, h }, setSize] = useState({ w: 1440, h: 900 });
  const [act, setAct] = useState(0);
  const [rushing, setRushing] = useState(false);
  const [flags, setFlags] = useState([]);
  const { line, pokes, poke } = useChatter();
  const wide = w >= 1024;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: container, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0002 });
  const speed = useVelocity(p);
  useMotionValueEvent(p, "change", (value) => setAct(ACTS.findIndex(({ until }) => value < until)));
  // Ambang naik dan turun dibedakan supaya posenya tidak berkedip saat kecepatannya di perbatasan.
  useMotionValueEvent(speed, "change", (value) => setRushing((fast) => Math.abs(value) > (fast ? 0.06 : 0.22)));

  // Posisi kursor, -1 sampai 1, dilunakkan dengan pegas.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const px = useSpring(pointerX, { stiffness: 70, damping: 15 });
  const py = useSpring(pointerY, { stiffness: 70, damping: 15 });

  function follow(event) {
    const box = stage.current.getBoundingClientRect();
    pointerX.set(((event.clientX - box.left) / box.width) * 2 - 1);
    pointerY.set(((event.clientY - box.top) / box.height) * 2 - 1);
  }

  // Si berang sedikit condong ke arah kursor, lalu diam setelah mendarat.
  const control = useTransform(p, [0.86, 0.93], [0.06, 0]);
  const baseX = useTransform(p, [0.15, 0.35, 0.6, 0.72], [0, wide ? w * 0.24 : 0, wide ? w * 0.24 : 0, 0]);
  const baseY = useTransform(
    p,
    [0, 0.15, 0.35, 0.6, 0.72, 0.8, 0.93],
    wide ? [h * 0.075, 0, h * 0.03, h * 0.03, 0, -h * 0.02, -h * 0.012] : [-h * 0.1, -h * 0.05, h * 0.22, h * 0.22, 0, 0, -h * 0.002],
  );
  const scale = useTransform(p, [0.15, 0.35, 0.6, 0.72, 0.93], wide ? [1, 0.95, 0.95, 0.6, 0.62] : [1, 0.6, 0.6, 0.6, 0.75]);
  const x = useTransform(() => baseX.get() + px.get() * control.get() * (w / 2));
  const y = useTransform(() => baseY.get() + py.get() * control.get() * (h / 2));
  const tilt = useSpring(useTransform(useVelocity(x), [-1400, 1400], [-38, 38]), { stiffness: 120, damping: 18 });
  const thrust = useTransform(speed, [-0.5, 0, 0.5], [0.7, 1, 1.9]);
  const flame = useTransform(p, [0.89, 0.94], [1, 0]);

  function plantFlag(event, index) {
    const planted = flags.includes(index);
    setFlags(planted ? flags.filter((item) => item !== index) : [...flags, index]);
    play(planted ? "pop" : "done");
    if (!planted) burstFrom(event.currentTarget.querySelector("svg"));
  }

  const skyY = useTransform(p, [0, 1], ["-75%", "0%"]);
  const starsOpacity = useTransform(p, [0.35, 0.65], [0, 1]);
  const starsY = useTransform(p, [0.3, 1], ["-12%", "12%"]);
  const discY = useTransform(p, [0, 0.42], [0, h * 1.1]);
  const wordY = useTransform(p, [0, 0.29], [0, h * 1.05]);
  const heroY = useTransform(p, [0, 0.2], [0, h * 0.8]);
  const groundY = useTransform(p, [0, 0.18], [0, h * 0.4]);

  // Bulan terlihat jauh dan kecil dulu, lalu membesar menjadi tempat mendarat.
  const moon = Math.max(w * 1.5, h * 1.3);
  const moonScale = useTransform(p, [0.58, 0.7, 0.8, 0.93], [0.05, 0.07, 0.14, 1]);
  const moonY = useTransform(p, [0.58, 0.7, 0.8, 0.93], [-h * 0.15, h * 0.2, h * 0.24, h * 0.64 + moon / 2]);
  const moonX = useTransform(p, [0.76, 0.9], [w * (wide ? 0.34 : 0.3), 0]);
  const landed = useTransform(p, [0.91, 0.96], [0, 1]);
  const landedVisibility = useTransform(p, (value) => (value > 0.91 ? "visible" : "hidden"));

  const { pose, eyes, hold, gear, waving } = ACTS[act];
  const look = {
    pose, eyes, hold, gear, waving,
    ...(line && { pose: "flail", eyes: "wow", hold: undefined, waving: false }),
    ...(rushing && { pose: "fly", eyes: "fast", hold: undefined, waving: false }),
  };

  return (
    <main ref={container} className="relative h-[440svh]">
      <div ref={stage} onPointerMove={follow} onPointerDown={follow} className="sticky top-0 h-svh touch-pan-y overflow-hidden">
        <motion.div className="journey-sky absolute inset-x-0 top-0 h-[400%]" style={{ y: skyY }} />
        <motion.div className="absolute inset-0" style={{ opacity: starsOpacity, y: starsY }}>
          <Starfield />
        </motion.div>

        <motion.div
          aria-hidden="true"
          className="absolute top-0 left-1/2 rounded-full bg-[#e9ecf7]"
          style={{ width: moon, height: moon, marginLeft: -moon / 2, marginTop: -moon / 2, x: moonX, y: moonY, scale: moonScale }}
        >
          {[[38, 4, 5], [58, 3, 3], [66, 8, 6], [29, 11, 4], [49, 14, 8]].map(([left, top, size]) => (
            <i key={left} className="absolute rounded-full bg-[#cdd3e7]" style={{ left: `${left}%`, top: `${top}%`, width: `${size}%`, height: `${size * 0.6}%` }} />
          ))}
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: discY }}
          className="absolute top-[14%] left-1/2 size-[92vw] -translate-x-1/2 rounded-full bg-disc lg:top-[13%] lg:size-[46vw]"
        />
        {PUFFS.map((puff) => (
          <Puff key={puff[0]} p={p} puff={puff} h={h} />
        ))}

        <motion.h1
          aria-label="Berangkat"
          style={{ y: wordY }}
          className="absolute inset-x-0 top-24 flex justify-center font-display text-[19.5vw] leading-[0.8] text-word lg:top-20 lg:text-[min(19vw,38svh)]"
        >
          {[..."Berangkat"].map((letter, index) => (
            <motion.span
              key={index}
              aria-hidden="true"
              className="inline-block cursor-default"
              whileHover={{ y: "-0.16em", rotate: index % 2 ? 8 : -8 }}
              whileTap={{ scale: 0.85 }}
              onHoverStart={() => play("pop")}
              transition={{ type: "spring", stiffness: 500, damping: 11 }}
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>

        {/* Si berang */}
        <motion.div
          className="absolute top-1/2 left-1/2 z-10 h-[40svh] lg:h-[52svh]"
          style={{ x, y, scale, rotate: tilt, translateX: "-50%", translateY: "-50%", "--thrust": thrust, "--flame": flame, "--look-x": px, "--look-y": py }}
        >
          <div className="hero-rise h-full">
            <div className="hover relative h-full">
              <button type="button" onClick={poke} aria-label="Colek si berang" className="block h-full cursor-grab rounded-full active:scale-95">
                <Berang
                  flames
                  className="h-full"
                  boostKey={pokes + flags.length}
                  {...look}
                />
              </button>
              {line && <span className="bubble absolute bottom-[92%] left-[82%]">{line}</span>}
            </div>
          </div>
        </motion.div>

        {/* 1. Landasan */}
        <motion.div style={{ y: groundY }} className="pointer-events-none absolute inset-0">
          <Clouds className="h-[11vw] min-h-20" />
          <p className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 font-semibold text-ink">
            Scroll untuk terbang <ArrowDown className="size-5 animate-bounce" aria-hidden="true" />
          </p>
          <Signature className="absolute bottom-5 left-10 text-muted max-lg:hidden" />
        </motion.div>
        <motion.div
          style={{ y: heroY }}
          className="pointer-events-none absolute inset-x-5 bottom-28 z-20 lg:inset-x-10 lg:bottom-[13vw]"
        >
          <div className="pointer-events-auto lg:ml-auto lg:w-[27vw] lg:min-w-80">
            <QuickAdd />
          </div>
        </motion.div>

        {/* 2. Tancapkan bendera */}
        <Station p={p} range={[0.25, 0.37, 0.6, 0.74]} className="flex flex-col items-start gap-10 px-5 pt-24 text-white lg:justify-center lg:gap-14 lg:px-20 lg:pt-0">
          <h2 className="font-display text-5xl leading-none lg:text-8xl">
            Selesai?
            <br />
            Tancapkan!
          </h2>
          <ul className="flex items-end gap-4 sm:gap-10">
            {SAMPLES.map(({ name, priority, seed }, index) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={flags.includes(index)}
                  onClick={(event) => plantFlag(event, index)}
                  className="group pointer-events-auto grid justify-items-center gap-3 text-lg font-semibold sm:text-xl"
                >
                  <Planet
                    seed={seed}
                    priority={priority}
                    done={flags.includes(index)}
                    className={`transition-transform duration-300 group-hover:scale-110 group-active:scale-90 ${["size-20 sm:size-28", "size-24 sm:size-36", "size-28 sm:size-44"][index]}`}
                  />
                  <span className={flags.includes(index) ? "line-through opacity-70" : ""}>{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </Station>

        {/* 3. Mendarat */}
        <motion.section style={{ opacity: landed, visibility: landedVisibility }} className="absolute inset-0 z-20 text-center">
          <h2 className="absolute inset-x-5 top-24 font-display text-5xl leading-none text-white sm:text-7xl lg:top-24 lg:text-[7vw]">Giliranmu!</h2>
          <div className="absolute inset-x-5 top-[73%] text-navy">
            <Link href="/tugas" onClick={() => play("boost")} className="btn bg-navy px-8 py-4 text-xl text-white hover:scale-105">
              Mulai misiku <ArrowRight className="size-6" aria-hidden="true" />
            </Link>
            <Signature className="mt-6 text-navy/75" />
          </div>
        </motion.section>

        <Navbar
          current="/"
          className={`absolute inset-x-0 top-0 z-30 px-5 py-4 transition-colors duration-500 lg:px-10 ${act > 0 ? "text-white" : "text-word in-data-[theme=dark]:text-ink"}`}
        />
      </div>
    </main>
  );
}

/** Bagian yang masuk dari atas dan keluar ke bawah sesuai rentang ketinggian. */
function Station({ p, range, className, children }) {
  const y = useTransform(p, range, ["-100%", "0%", "0%", "100%"]);
  const visibility = useTransform(p, (value) => (value > range[0] && value < range[3] ? "visible" : "hidden"));
  return (
    <motion.section style={{ y, visibility }} className={`pointer-events-none absolute inset-0 z-20 ${className}`}>
      {children}
    </motion.section>
  );
}

function Puff({ p, puff: [start, left, width, speed], h }) {
  const y = useTransform(p, [start, start + speed], [-220, h + 60]);
  return (
    <motion.svg viewBox="0 0 200 90" aria-hidden="true" style={{ y, left: `${left}%`, width }} className="absolute top-0 fill-white/85 in-data-[theme=dark]:fill-[#3f3a86]/70">
      <path d="M30 88a28 28 0 0 1-4-55A38 38 0 0 1 96 18a30 30 0 0 1 48 14 28 28 0 0 1 26 56z" />
    </motion.svg>
  );
}
