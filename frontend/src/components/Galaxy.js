"use client";

import { AnimatePresence, motion } from "motion/react";
import { describeDue } from "@/lib/due";
import { play } from "@/lib/sound";
import Planet from "./Planet";
import Starfield from "./Starfield";

const SIZE = { rendah: "size-16", normal: "size-22", tinggi: "size-28" };

/** Semua tugas sebagai planet. Ukuran menunjukkan prioritas, bendera berarti selesai. */
export default function Galaxy({ todos, onSelect }) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-b from-[#15143a] to-[#4b2a6b] p-4 text-white sm:p-8">
      <Starfield />
      <ul className="relative grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-y-6">
        <AnimatePresence>
          {todos.map((todo) => {
            const due = todo.due_date && !todo.completed_at && describeDue(todo.due_date);
            // Geseran tetap per id supaya planet tidak berbaris kaku tapi juga tidak lompat-lompat.
            const shift = ((todo.id * 37) % 50) - 10;
            return (
              <motion.li
                key={todo.id}
                layout
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                style={{ paddingTop: shift + 10 }}
              >
                <button
                  type="button"
                  onClick={() => {
                    play("pop");
                    onSelect(todo.id);
                  }}
                  className="group mx-auto grid w-full justify-items-center gap-2 rounded-3xl p-2"
                >
                  <span className="drift grid h-28 place-items-center" style={{ animationDelay: `-${(todo.id * 7) % 5}s` }}>
                    <Planet
                      seed={todo.id}
                      priority={todo.priority}
                      done={Boolean(todo.completed_at)}
                      className={`${SIZE[todo.priority]} transition-transform duration-300 group-hover:scale-115`}
                    />
                  </span>
                  <span className={`line-clamp-2 font-semibold wrap-anywhere ${todo.completed_at ? "line-through opacity-65" : ""}`}>{todo.name}</span>
                  {due && <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${due.late ? "bg-[#ff9d87] text-navy" : "bg-white/15"}`}>{due.text}</span>}
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
