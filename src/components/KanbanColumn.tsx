"use client";

import { useState, type KeyboardEvent } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import type { KanbanCard, KanbanColumn as KanbanColumnType } from "@/lib/kanban";
import { CardComposer } from "./CardComposer";
import { SortableKanbanCard } from "./KanbanCardItem";

const COLUMN_ACCENTS = [
  {
    bar: "bg-indigo-600 dark:bg-indigo-400",
    pill: "bg-indigo-600/12 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
  },
  {
    bar: "bg-teal-600 dark:bg-teal-400",
    pill: "bg-teal-600/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300",
  },
  {
    bar: "bg-orange-600 dark:bg-orange-400",
    pill: "bg-orange-600/12 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300",
  },
];

interface KanbanColumnProps {
  column: KanbanColumnType;
  cards: KanbanCard[];
  accentIndex: number;
  onRenameColumn: (columnId: string, title: string) => void;
  onAddCard: (
    columnId: string,
    title: string,
    details: string,
    assignee: string
  ) => void;
  onDeleteCard: (cardId: string) => void;
}

/** Fixed Kanban column supporting inline renaming, droppable cards, and card creation. */
export function KanbanColumn({
  column,
  cards,
  accentIndex,
  onRenameColumn,
  onAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const [isComposing, setIsComposing] = useState(false);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  const accent = COLUMN_ACCENTS[accentIndex % COLUMN_ACCENTS.length];

  function startEditingTitle() {
    setTitleDraft(column.title);
    setIsEditingTitle(true);
  }

  function commitTitle() {
    if (titleDraft.trim()) {
      onRenameColumn(column.id, titleDraft);
    }
    setIsEditingTitle(false);
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      commitTitle();
    } else if (event.key === "Escape") {
      setTitleDraft(column.title);
      setIsEditingTitle(false);
    }
  }

  return (
    <section
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className={`flex flex-col rounded-2xl border bg-[var(--bg-column)] overflow-hidden transition-colors min-w-[260px] flex-1 ${
        isOver
          ? "border-indigo-500 ring-2 ring-indigo-500/20"
          : "border-[var(--border-subtle)]"
      }`}
    >
      <div className={`h-1 w-full ${accent.bar}`} />

      <header className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2.5">
        {isEditingTitle ? (
          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={handleTitleKeyDown}
            aria-label={`Column name for ${column.title}`}
            autoFocus
            className="w-full rounded-md border border-[var(--accent-indigo)] bg-[var(--bg-card)] px-2 py-0.5 text-sm font-bold text-[var(--text-primary)] focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={startEditingTitle}
            title="Click to rename column"
            className="group flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-1 py-0.5 text-left transition-colors hover:bg-[var(--bg-card)]/60 cursor-pointer"
          >
            <h2 className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)]">
              {column.title}
            </h2>
            <Pencil
              aria-hidden="true"
              className="h-3 w-3 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100"
            />
          </button>
        )}

        <span
          aria-label={`${cards.length} cards`}
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${accent.pill}`}
        >
          {cards.length}
        </span>
      </header>

      <div
        ref={setNodeRef}
        className="flex flex-1 flex-col gap-2.5 px-3 pb-3 min-h-[140px]"
      >
        <SortableContext
          items={column.cardIds}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <SortableKanbanCard
              key={card.id}
              card={card}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && !isComposing && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] p-4 text-center text-xs text-[var(--text-muted)]">
            Drop card here
          </div>
        )}

        {isComposing ? (
          <CardComposer
            columnTitle={column.title}
            onAdd={(title, details, assignee) => {
              onAddCard(column.id, title, details, assignee);
              setIsComposing(false);
            }}
            onCancel={() => setIsComposing(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsComposing(true)}
            aria-label={`Add card to ${column.title}`}
            className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-all hover:border-[var(--accent-indigo)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        )}
      </div>
    </section>
  );
}
