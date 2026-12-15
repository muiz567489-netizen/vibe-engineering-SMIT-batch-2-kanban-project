"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";

interface CardComposerProps {
  columnTitle: string;
  onAdd: (title: string, details: string, assignee: string) => void;
  onCancel: () => void;
}

/** Inline form for creating a card with title, details, and responsible person. */
export function CardComposer({ columnTitle, onAdd, onCancel }: CardComposerProps) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !assignee.trim()) return;
    onAdd(title, details, assignee);
  }

  const canSubmit = title.trim().length > 0 && assignee.trim().length > 0;

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={`Add card to ${columnTitle}`}
      className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 shadow-sm space-y-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          New task
        </span>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel adding card"
          className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-column)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Card title"
        aria-label="Card title"
        autoFocus
        required
        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card-subtle)] px-2.5 py-1.5 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-indigo)] focus:outline-none"
      />

      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Task details"
        aria-label="Task details"
        rows={2}
        className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card-subtle)] px-2.5 py-1.5 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-indigo)] focus:outline-none"
      />

      <input
        type="text"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        placeholder="Responsible person"
        aria-label="Responsible person"
        required
        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-teal)] focus:outline-none"
      />

      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-column)] transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add card
        </button>
      </div>
    </form>
  );
}
