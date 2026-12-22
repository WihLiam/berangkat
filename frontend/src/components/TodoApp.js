"use client";

import { LayoutList, Orbit, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { useTodos } from "@/lib/useTodos";
import Berang from "./Berang";
import FlightPath from "./FlightPath";
import FocusMode from "./FocusMode";
import Galaxy from "./Galaxy";
import LogBook from "./LogBook";
import Modal from "./Modal";
import Navbar from "./Navbar";
import Signature from "./Signature";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

const STATUS = {
  semua: () => true,
  aktif: (todo) => !todo.completed_at,
  selesai: (todo) => Boolean(todo.completed_at),
};

const RANK = { tinggi: 0, normal: 1, rendah: 2 };

const SORT = {
  terbaru: { label: "Terbaru", compare: (a, b) => b.id - a.id },
  tenggat: {
    label: "Tenggat terdekat",
    compare: (a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || b.id - a.id,
  },
  prioritas: { label: "Prioritas", compare: (a, b) => RANK[a.priority] - RANK[b.priority] || b.id - a.id },
};

const VIEWS = [
  { key: "daftar", label: "Tampilan daftar", Icon: LayoutList },
  { key: "galaksi", label: "Tampilan galaksi", Icon: Orbit },
];

// Pose si berang untuk tiap alasan daftar terlihat kosong.
const EMPTY = {
  baru: { pose: "hold", hold: "pencil", eyes: "happy" },
  cari: { pose: "think", hold: "lens", goggles: "up" },
  aktif: { pose: "hold", hold: "star", eyes: "wink" },
  selesai: { pose: "hold", hold: "flag", eyes: "open" },
};

const focusComposer = () => document.querySelector("[data-composer]")?.focus();

export default function TodoApp() {
  const { todos, summary, loadError, toast, load, add, edit, toggle, remove, focus } = useTodos();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("semua");
  const [sort, setSort] = useState("terbaru");
  const [view, setView] = useState("daftar");
  const [selectedId, setSelectedId] = useState(null);
  const [focusing, setFocusing] = useState(null);
  const [logOpen, setLogOpen] = useState(false);
  const searchBox = useRef(null);

  useEffect(() => {
    function onKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches?.("input, textarea, select")) return;
      if (event.key !== "/" && event.key !== "n") return;
      event.preventDefault();
      if (event.key === "/") searchBox.current?.focus();
      else focusComposer();
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  // Fungsi stabil supaya interval timer tidak diatur ulang setiap kali halaman dirender.
  const focusRef = useRef(focus);
  useEffect(() => {
    focusRef.current = focus;
  });
  const focusingId = focusing?.id;
  const logFocus = useCallback((minutes) => focusRef.current(focusingId, minutes), [focusingId]);

  const all = todos ?? [];
  const doneCount = all.filter(STATUS.selesai).length;
  const counts = { semua: all.length, aktif: all.length - doneCount, selesai: doneCount };
  const query = search.trim();
  const selected = all.find((todo) => todo.id === selectedId);

  // Yang belum selesai selalu di atas, lalu mengikuti urutan pilihan pengguna.
  const visible = all
    .filter(STATUS[status])
    .filter((todo) => todo.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Boolean(a.completed_at) - Boolean(b.completed_at) || SORT[sort].compare(a, b));

  const item = (todo) => (
    <TodoItem
      todo={todo}
      query={query}
      onToggle={toggle}
      onEdit={edit}
      onRemove={remove}
      onFocus={(target) => {
        play("pop");
        setSelectedId(null);
        setFocusing(target);
      }}
    />
  );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(19rem,32%)_1fr] lg:grid-rows-[auto_1fr]">
      <Navbar current="/tugas" className="px-5 py-3 md:pr-14 lg:col-start-2 lg:px-14 lg:pt-6" />

      <FlightPath
        done={doneCount}
        total={all.length}
        notice={todos ? undefined : loadError ? "Kontak terputus" : "Sebentar…"}
        summary={summary}
        onOpenLog={() => {
          play("pop");
          setLogOpen(true);
        }}
        className="lg:sticky lg:top-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-svh"
      />

      <main className="w-full max-w-5xl px-5 pt-8 pb-36 md:pr-14 lg:col-start-2 lg:px-14">
        <h1 className="sr-only">Tugasku</h1>
        <div data-tour="composer">
          <TodoForm onSubmit={add} />
        </div>

        <div data-tour="tools" className="mt-8 flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 flex-1 max-sm:basis-full">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              ref={searchBox}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Cari nama tugas"
              placeholder="Cari nama tugas"
              className="h-12 w-full rounded-full border border-line bg-surface pr-4 pl-12 placeholder:text-muted"
            />
          </div>
          <div role="group" aria-label="Saring status" className="flex rounded-full bg-ink/8 p-1">
            {Object.keys(STATUS).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={status === key}
                onClick={() => {
                  play("pop");
                  setStatus(key);
                }}
                className="relative rounded-full px-3.5 py-2 capitalize tabular-nums aria-pressed:font-semibold aria-pressed:text-sheet"
              >
                {status === key && <motion.span layoutId="status-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">
                  {key} {counts[key]}
                </span>
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Urutkan"
            className="h-12 rounded-full border border-line bg-surface px-4"
          >
            {Object.entries(SORT).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <div role="group" aria-label="Tampilan" className="ml-auto flex rounded-full bg-ink/8 p-1">
            {VIEWS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                aria-label={label}
                title={label}
                onClick={() => {
                  play("pop");
                  setView(key);
                }}
                className="relative grid size-10 place-items-center rounded-full aria-pressed:text-navy"
              >
                {view === key && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-jet" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <Icon className="relative size-5" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div data-tour="list" className="mt-6 min-h-40">
          {todos === null ? (
            <div className="grid justify-items-center gap-6 py-16 text-center">
              <div className={loadError ? "" : "hover"}>
                <Berang className="h-40" {...(loadError ? { pose: "flail", eyes: "dizzy", goggles: "up" } : { pose: "fly", eyes: "fast", flames: true })} />
              </div>
              {loadError ? (
                <>
                  <p className="text-lg">{loadError}</p>
                  <button type="button" onClick={load} className="btn bg-jet text-navy">
                    Coba lagi
                  </button>
                </>
              ) : (
                <p className="sr-only">Mengambil daftar tugas</p>
              )}
            </div>
          ) : visible.length === 0 ? (
            <div className="grid justify-items-center gap-6 py-14 text-center">
              <button type="button" onClick={focusComposer} aria-label="Tulis tugas baru" className="hover rounded-full px-10">
                <Berang className="h-44" {...EMPTY[all.length === 0 ? "baru" : query ? "cari" : status]} />
              </button>
              <p className="text-lg text-muted">
                {all.length === 0
                  ? "Galaksimu masih kosong. Buat planet pertamamu!"
                  : query
                    ? `Tidak ada planet bernama “${query}”.`
                    : status === "aktif"
                      ? "Semua sudah selesai!"
                      : "Belum ada bendera yang tertancap."}
              </p>
            </div>
          ) : view === "galaksi" ? (
            <Galaxy todos={visible} onSelect={setSelectedId} />
          ) : (
            <ul className="grid gap-3">
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((todo) => (
                  <motion.li
                    key={todo.id}
                    layout="position"
                    initial={{ opacity: 0, y: -40, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 160, rotate: 6, transition: { duration: 0.22 } }}
                    transition={{ type: "spring", stiffness: 340, damping: 30 }}
                  >
                    {item(todo)}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
        <Signature className="mt-16 text-center text-muted lg:hidden" />
      </main>

      {selected && (
        <Modal label={selected.name} onClose={() => setSelectedId(null)} className="w-[min(38rem,calc(100vw-2rem))] rounded-3xl bg-surface p-0 text-ink">
          {item(selected)}
        </Modal>
      )}
      {logOpen && <LogBook summary={summary} onClose={() => setLogOpen(false)} />}
      {focusing && <FocusMode todo={focusing} onLog={logFocus} onFinishTodo={toggle} onClose={() => setFocusing(null)} />}

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-5 z-40 mx-auto flex w-fit max-w-lg animate-[toast_.35s_ease-out] items-center gap-4 rounded-full bg-ink py-2.5 pr-3 pl-5 text-sheet max-sm:mr-24"
        >
          <p className="line-clamp-2 min-w-0 py-1.5 pr-2 font-semibold wrap-anywhere">{toast.message}</p>
          {toast.undo && (
            <button type="button" onClick={toast.undo} className="rounded-full bg-jet px-4 py-2 font-semibold text-navy">
              Urungkan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
