"use client";

import { Moon, Sun, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { toggleFlag, toggleTheme } from "@/lib/prefs";
import { play } from "@/lib/sound";
import Berang from "./Berang";

const LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/tugas", label: "Tugas" },
];

const iconButton = "grid size-11 place-items-center rounded-full hover:bg-current/15";

// Kedua versi ikon selalu dirender dan CSS yang memilih, jadi server tidak perlu tahu preferensinya.
export default function Navbar({ current, className = "" }) {
  return (
    <header className={`flex items-center justify-between gap-2 ${className}`}>
      <Link href="/" className="group flex items-center gap-2.5 font-display text-xl">
        <span className="grid size-11 place-items-center rounded-full bg-[#5c4fb3]">
          <Berang still crop="head" eyes="wink" goggles="up" className="w-10 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-115" />
        </span>
        <span className="max-sm:sr-only">Berangkat</span>
      </Link>
      <nav aria-label="Utama" className="flex items-center font-semibold">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={current === href ? "page" : undefined}
            className="rounded-full px-3 py-2.5 decoration-2 underline-offset-8 hover:bg-current/15 aria-[current=page]:underline sm:px-4"
          >
            {label}
          </Link>
        ))}
        <button
          type="button"
          aria-label="Nyalakan atau matikan suara"
          className={iconButton}
          onClick={() => {
            toggleFlag("muted");
            play("pop");
          }}
        >
          <Volume2 className="size-5 in-data-muted:hidden" aria-hidden="true" />
          <VolumeX className="hidden size-5 in-data-muted:block" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Ganti tema siang atau malam"
          className={iconButton}
          onClick={() => {
            toggleTheme();
            play("pop");
          }}
        >
          <Moon className="size-5 in-data-[theme=dark]:hidden" aria-hidden="true" />
          <Sun className="hidden size-5 in-data-[theme=dark]:block" aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
