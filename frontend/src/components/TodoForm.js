"use client";

import { Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { isoInDays } from "@/lib/due";
import { play } from "@/lib/sound";
import Planet from "./Planet";

const PRIORITIES = [
  { value: "rendah", size: "size-9" },
  { value: "normal", size: "size-12" },
  { value: "tinggi", size: "size-14" },
];

const DUE = [
  { label: "Hari ini", days: 0 },
  { label: "Besok", days: 1 },
  { label: "Minggu depan", days: 7 },
];

/** Dipakai untuk menambah (tanpa `todo`, terbuka saat disentuh) dan mengedit (dengan `todo`). */
export default function TodoForm({ todo, onSubmit, onCancel }) {
  const id = useId();
  const [open, setOpen] = useState(Boolean(todo));
  const [due, setDue] = useState(todo?.due_date ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { name, description = "", priority = "normal" } = Object.fromEntries(new FormData(form));
    if (!name.trim()) {
      setError("Nama tugas belum diisi.");
      form.elements.name.focus();
      return;
    }

    setBusy(true);
    setError("");
    try {
      await onSubmit({ name, description: description.trim() || null, priority, due_date: due || null });
      play("done");
      if (!todo) {
        form.reset();
        setDue("");
        form.elements.name.focus();
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="composer">
      <div className="flex items-center gap-2 p-2 pl-5">
        <label htmlFor={`${id}-name`} className="sr-only">
          Nama tugas
        </label>
        <input
          id={`${id}-name`}
          name="name"
          data-composer={todo ? undefined : ""}
          defaultValue={todo?.name}
          maxLength={120}
          autoComplete="off"
          autoFocus={Boolean(todo)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder="Nama tugas baru"
          className="min-w-0 flex-1 bg-transparent py-2 text-xl font-semibold outline-none placeholder:font-normal placeholder:text-muted"
        />
        {(onCancel || open) && (
          <button
            type="button"
            onClick={onCancel ?? (() => setOpen(false))}
            aria-label={onCancel ? "Batal" : "Tutup detail"}
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/8 hover:text-ink"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
        <button disabled={busy} className="btn h-12 bg-jet px-4 text-navy sm:px-6">
          {!todo && <Plus className="size-6" aria-hidden="true" />}
          <span className={todo ? "" : "max-sm:sr-only"}>{todo ? "Simpan" : "Tambah"}</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="overflow-hidden"
          >
            <div className="grid gap-5 border-t border-line p-5">
              <div>
                <label htmlFor={`${id}-description`} className="sr-only">
                  Deskripsi
                </label>
                <textarea
                  id={`${id}-description`}
                  name="description"
                  defaultValue={todo?.description ?? ""}
                  maxLength={1000}
                  rows={2}
                  placeholder="Deskripsi: detail, tautan, atau langkah pertama"
                  className="block field-sizing-content max-h-60 min-h-14 w-full resize-none bg-transparent outline-none placeholder:text-muted"
                />
              </div>

              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                <div role="group" aria-label="Tenggat" className="flex flex-wrap items-center gap-2">
                  {DUE.map(({ label, days }) => {
                    const date = isoInDays(days);
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={due === date}
                        onClick={() => {
                          play("pop");
                          setDue(due === date ? "" : date);
                        }}
                        className="chip"
                      >
                        {label}
                      </button>
                    );
                  })}
                  <input type="date" value={due} onChange={(event) => setDue(event.target.value)} aria-label="Pilih tanggal tenggat" className="chip w-38" />
                </div>

                <fieldset>
                  <legend className="sr-only">Prioritas</legend>
                  <div className="flex items-end gap-1">
                    {PRIORITIES.map(({ value, size }) => (
                      <label key={value} className="priority">
                        <input type="radio" name="priority" value={value} defaultChecked={value === (todo?.priority ?? "normal")} onChange={() => play("pop")} className="sr-only" />
                        <span className="grid h-14 place-items-center">
                          <Planet seed={todo?.id ?? 3} priority={value} className={size} />
                        </span>
                        <span className="text-sm font-medium capitalize">{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p id={`${id}-error`} role="alert" className="px-5 pb-4 font-medium text-late">
          {error}
        </p>
      )}
    </form>
  );
}
