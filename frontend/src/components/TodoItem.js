"use client";

import { CalendarDays, Check, Pencil, Timer, Trash2 } from "lucide-react";
import { useState } from "react";
import { burstFrom } from "@/lib/burst";
import { describeDue, formatDate } from "@/lib/due";
import { play } from "@/lib/sound";
import Planet from "./Planet";
import TodoForm from "./TodoForm";

function Highlight({ text, query }) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-jet text-navy">{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}

/** Satu tugas. Planetnya adalah kotak centang: diklik berarti selesai dan benderanya tertancap. */
export default function TodoItem({ todo, query = "", onToggle, onEdit, onRemove, onFocus }) {
  const [editing, setEditing] = useState(false);
  const done = Boolean(todo.completed_at);
  const due = todo.due_date && describeDue(todo.due_date);

  if (editing) {
    return (
      <TodoForm
        todo={todo}
        onCancel={() => setEditing(false)}
        onSubmit={async (data) => {
          await onEdit(todo.id, data);
          setEditing(false);
        }}
      />
    );
  }

  function toggle(event) {
    play(done ? "pop" : "done");
    if (!done) burstFrom(event.currentTarget.parentElement);
    onToggle(todo);
  }

  const actions = [
    { label: "Fokus", Icon: Timer, run: () => onFocus(todo), hidden: done, tone: "hover:bg-jet hover:text-navy" },
    { label: "Edit", Icon: Pencil, run: () => setEditing(true), tone: "hover:bg-ink hover:text-surface" },
    { label: "Hapus", Icon: Trash2, run: () => onRemove(todo), tone: "hover:bg-late hover:text-surface" },
  ];

  return (
    <article className={`todo-card group ${done ? "todo-done" : ""}`}>
      <label className="planet-check">
        <input type="checkbox" checked={done} onChange={toggle} aria-label={`Tandai selesai: ${todo.name}`} className="sr-only" />
        <Planet seed={todo.id} priority={todo.priority} done={done} className="size-full" />
        <span className="planet-check-badge">
          <Check className="size-4" strokeWidth={4} aria-hidden="true" />
        </span>
      </label>

      <div className="min-w-0 flex-1 basis-44">
        <h3 className={`text-xl leading-snug font-semibold wrap-anywhere ${done ? "text-muted line-through" : ""}`}>
          <Highlight text={todo.name} query={query} />
        </h3>
        {todo.description && <p className="mt-0.5 max-w-[60ch] whitespace-pre-line text-muted wrap-anywhere">{todo.description}</p>}
        {(due || todo.focus_minutes > 0) && (
          <p className="mt-2 flex flex-wrap gap-2 text-sm font-semibold">
            {due && (
              <span className={`tag ${due.late && !done ? "bg-late text-surface" : "bg-ink/8"}`} title={formatDate(todo.due_date)}>
                <CalendarDays className="size-4" aria-hidden="true" />
                {done ? formatDate(todo.due_date) : due.text}
              </span>
            )}
            {todo.focus_minutes > 0 && (
              <span className="tag bg-ink/8" title="Total waktu fokus">
                <Timer className="size-4" aria-hidden="true" />
                {todo.focus_minutes} menit
              </span>
            )}
          </p>
        )}
      </div>

      <div className="ml-auto flex shrink-0 gap-1">
        {actions
          .filter((action) => !action.hidden)
          .map(({ label, Icon, run, tone }) => (
            <button key={label} type="button" onClick={run} aria-label={`${label} ${todo.name}`} title={label} className={`grid size-11 place-items-center rounded-full text-muted transition-colors ${tone}`}>
              <Icon className="size-5" aria-hidden="true" />
            </button>
          ))}
      </div>
    </article>
  );
}
