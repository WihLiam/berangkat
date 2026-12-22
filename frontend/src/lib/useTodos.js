"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { celebrate } from "./burst";
import { NEW_CREW, summarize } from "./progress";
import { play } from "./sound";

export function useTodos() {
  const [todos, setTodos] = useState(null); // null = belum selesai dimuat
  const [loadError, setLoadError] = useState("");
  const [summary, setSummary] = useState(NEW_CREW);
  const [toast, setToast] = useState(null);

  const load = useCallback(
    () =>
      api.list().then(
        (list) => {
          setTodos(list);
          setLoadError("");
        },
        (error) => setLoadError(error.message),
      ),
    [],
  );

  // Riwayat hanya pelengkap: kalau gagal dimuat, daftar tugas tetap bisa dipakai.
  const loadSummary = useCallback(
    () =>
      api.log().then(
        (log) => {
          const next = summarize(log);
          setSummary(next);
          return next;
        },
        () => null,
      ),
    [],
  );

  useEffect(() => {
    load();
    loadSummary();
  }, [load, loadSummary]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(timer);
  }, [toast]);

  const replace = (todo) => setTodos((list) => list.map((item) => (item.id === todo.id ? todo : item)));

  async function add(data) {
    const todo = await api.create(data);
    setTodos((list) => [todo, ...(list ?? [])]);
  }

  async function edit(id, data) {
    replace(await api.update(id, data));
  }

  // Centang langsung berubah di layar, lalu dibatalkan kalau server menolak.
  async function toggle(todo) {
    const completed = !todo.completed_at;
    const allDone = completed && todos.every((item) => item.id === todo.id || item.completed_at);
    replace({ ...todo, completed_at: completed ? new Date().toISOString() : null });
    try {
      replace(await api.update(todo.id, { completed }));
      const next = await loadSummary();
      const promoted = completed && next && next.rank.at > summary.rank.at;
      if (promoted) setToast({ message: `Naik pangkat jadi ${next.rank.name}!` });
      if (promoted || allDone) {
        celebrate();
        play("win");
      }
    } catch (error) {
      replace(todo);
      setToast({ message: error.message });
    }
  }

  async function remove(todo) {
    try {
      await api.remove(todo.id);
      setTodos((list) => list.filter((item) => item.id !== todo.id));
      play("drop");
      setToast({ message: `“${todo.name}” dihapus.`, undo: () => restore(todo.id) });
    } catch (error) {
      setToast({ message: error.message });
    }
  }

  async function focus(id, minutes) {
    try {
      replace(await api.focus(id, minutes));
      loadSummary();
    } catch (error) {
      setToast({ message: error.message });
    }
  }

  async function restore(id) {
    try {
      const todo = await api.restore(id);
      setTodos((list) => [...list, todo].sort((a, b) => b.id - a.id));
      setToast(null);
      play("pop");
    } catch (error) {
      setToast({ message: error.message });
    }
  }

  return { todos, summary, loadError, toast, load, add, edit, toggle, remove, focus };
}
