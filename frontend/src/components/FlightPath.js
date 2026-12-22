"use client";

import { Flame, Star } from "lucide-react";
import { useChatter } from "@/lib/useChatter";
import Berang from "./Berang";
import Clouds from "./Clouds";
import Signature from "./Signature";
import Starfield from "./Starfield";

function caption(done, total) {
  if (total === 0) return "Tulis satu untuk menyalakan jetpack.";
  if (done === 0) return "Siap lepas landas!";
  if (done === total) return "Sampai di bulan!";
  return `${total - done} lagi sampai di bulan`;
}

// Si berang bereaksi terhadap isi daftar: tidur, bersiap, terbang, atau merayakan.
function mood(done, total, notice, poked) {
  if (poked) return { pose: "flail", eyes: "wow", flames: true };
  if (notice) return { pose: "stand", eyes: "focus" };
  if (total === 0) return { pose: "sleep", eyes: "sleep", gear: "nightcap", goggles: "none" };
  if (done === 0) return { pose: "wave", eyes: "open", flames: true };
  if (done === total) return { pose: "cheer", eyes: "happy", gear: "helmet" };
  return { pose: "fly", eyes: "open", flames: true };
}

/**
 * Kemajuan sebagai perjalanan ke bulan: satu titik di jalur mewakili satu tugas.
 * `notice` menggantikan angka selama daftar belum bisa ditampilkan.
 */
export default function FlightPath({ done, total, notice, summary, onOpenLog, className = "" }) {
  const { line, pokes, poke } = useChatter();
  const progress = total ? done / total : 0;
  const stops = total <= 24 ? Array.from({ length: total }, (_, i) => i + 1) : [];

  return (
    <section aria-label="Kemajuan" className={`flex flex-col ${className}`}>
      <div data-tour="flight" className="flight lg:flex-1" style={{ "--p": progress }}>
        <Starfield className="max-lg:left-1/2 lg:bottom-1/2" />

        <svg viewBox="0 0 240 240" className="flight-moon" aria-hidden="true">
          <circle cx="120" cy="120" r="120" fill="#e9ecf7" />
          <g fill="#c9cfe4">
            <circle cx="70" cy="178" r="22" />
            <circle cx="150" cy="196" r="13" />
            <circle cx="40" cy="112" r="14" />
            <circle cx="186" cy="150" r="17" />
            <circle cx="58" cy="60" r="18" />
          </g>
        </svg>

        {stops.map((n) => (
          <span
            key={n}
            className={`flight-stop size-3 rounded-full border-2 border-white transition-colors duration-700 ${n <= done ? "bg-white" : ""}`}
            style={{ "--at": n / total }}
          />
        ))}

        <div className="flight-berang">
          <button type="button" onClick={poke} aria-label="Colek si berang" className="hover block h-full rounded-full">
            <Berang {...mood(done, total, notice, line)} className="h-full" boostKey={`${done}-${pokes}`} />
          </button>
        </div>
        {line && <span className="bubble flight-bubble">{line}</span>}

        <Clouds className="hidden h-24 lg:block" />
      </div>

      <div className="flex items-center justify-between gap-4 bg-sheet px-5 pt-5 md:pr-14 lg:relative lg:-mt-1 lg:flex-col lg:px-6 lg:pt-1 lg:pb-7 lg:text-center">
        <div aria-live="polite">
          <p className="font-display text-3xl leading-tight lg:text-4xl">
            {notice ?? (total ? `${done} dari ${total}` : "Belum ada tugas")}
          </p>
          <p className="min-h-6 text-muted">{!notice && caption(done, total)}</p>
        </div>
        <button
          type="button"
          data-tour="rank"
          onClick={onOpenLog}
          aria-label={`Buku log: ${summary.stars} bintang, pangkat ${summary.rank.name}, streak ${summary.streak} hari`}
          className="flex shrink-0 items-center gap-3 rounded-full bg-surface py-2 pr-4 pl-3 font-semibold tabular-nums transition-transform hover:scale-105 active:scale-95"
        >
          <span className="flex items-center gap-1.5">
            <Star className="size-5 fill-[#ffc83d] text-[#e2a200]" aria-hidden="true" />
            {summary.stars}
          </span>
          <span className="flex items-center gap-1.5">
            <Flame className="size-5 fill-jet text-hot" aria-hidden="true" />
            {summary.streak}
          </span>
          <span className="max-sm:hidden">{summary.rank.name}</span>
        </button>
        <Signature className="text-muted max-lg:hidden" />
      </div>
    </section>
  );
}
