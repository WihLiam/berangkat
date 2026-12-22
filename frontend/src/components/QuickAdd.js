"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { play } from "@/lib/sound";

/** Form singkat di halaman awal: simpan tugas pertama, lalu buka daftarnya. */
export default function QuickAdd() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    if (!name) return router.push("/tugas");

    setBusy(true);
    setError("");
    try {
      await api.create({ name });
      form.reset();
      play("done");
      router.push("/tugas");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="quick-name" className="font-semibold">
        Mau menyelesaikan apa hari ini?
      </label>
      <div className="mt-2 flex rounded-full border border-line bg-surface p-1.5 text-ink focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-navy in-data-[theme=dark]:focus-within:outline-jet">
        <input
          id="quick-name"
          name="name"
          maxLength={120}
          autoComplete="off"
          placeholder="Revisi proposal"
          className="min-w-0 flex-1 bg-transparent px-4 outline-none placeholder:text-muted"
        />
        <button disabled={busy} className="btn bg-navy px-5 text-white in-data-[theme=dark]:bg-jet in-data-[theme=dark]:text-navy">
          {busy ? "Menyimpan" : "Catat"}
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-surface px-4 py-2 text-late">
          {error}
        </p>
      )}
    </form>
  );
}
