"use client";

import { Check, Flame, Star, Timer, X } from "lucide-react";
import { RANKS } from "@/lib/progress";
import Berang from "./Berang";
import Modal from "./Modal";

export default function LogBook({ summary, onClose }) {
  const { stars, rank, next, streak, week, focusMinutes } = summary;
  const fill = next ? ((stars - rank.at) / (next.at - rank.at)) * 100 : 100;

  return (
    <Modal label="Buku log" onClose={onClose} className="w-[min(34rem,calc(100vw-2rem))] rounded-[2rem] bg-surface text-ink">
      <div className="relative overflow-hidden bg-navy px-7 pt-7 pb-8 text-white">
        <Berang pose="hold" hold="star" eyes="wow" className="absolute top-9 right-28 h-64 max-sm:hidden" />
        <p className="font-semibold text-white/75">Pangkatmu</p>
        <h2 className="font-display text-5xl">{rank.name}</h2>
        <div className="mt-6 h-4 overflow-hidden rounded-full bg-[#45448a] sm:w-[52%]">
          <div className="h-full rounded-full bg-jet transition-[width] duration-700" style={{ width: `${fill}%` }} />
        </div>
        <p className="relative mt-2 text-white/75">
          {next ? `${next.at - stars} bintang lagi jadi ${next.name}` : "Pangkat tertinggi. Luar biasa!"}
        </p>
        <button type="button" onClick={onClose} aria-label="Tutup" className="absolute top-5 right-5 grid size-11 place-items-center rounded-full hover:bg-white/15">
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>

      <div className="p-7">
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[
            [Star, stars, "bintang"],
            [Flame, streak, "hari beruntun"],
            [Timer, focusMinutes, "menit fokus"],
          ].map(([Icon, value, label]) => (
            <div key={label} className="flex flex-col-reverse items-center">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="flex flex-col items-center gap-1 font-display text-4xl tabular-nums">
                <Icon className="size-7 text-jet" aria-hidden="true" />
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <ol className="mt-8 flex justify-between gap-1" aria-label="Tujuh hari terakhir">
          {week.map(({ label, count }, index) => (
            <li key={index} className="grid justify-items-center gap-2 text-sm text-muted">
              <span className={`grid size-10 place-items-center rounded-full font-semibold sm:size-12 ${count ? "bg-jet text-navy" : "border-2 border-dashed border-line"}`}>
                {count || <span className="sr-only">0</span>}
              </span>
              {label}
            </li>
          ))}
        </ol>

        <ol className="mt-8 flex flex-wrap gap-2" aria-label="Semua pangkat">
          {RANKS.map(({ name, at }) => (
            <li
              key={name}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${stars >= at ? "bg-ink text-surface" : "border border-line text-muted"}`}
            >
              {stars >= at ? <Check className="size-4" aria-hidden="true" /> : <Star className="size-4" aria-hidden="true" />}
              {name} {stars < at && at}
            </li>
          ))}
        </ol>
      </div>
    </Modal>
  );
}
