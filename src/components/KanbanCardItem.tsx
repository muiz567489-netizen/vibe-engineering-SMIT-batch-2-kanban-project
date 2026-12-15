"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { getInitials, type KanbanCard } from "@/lib/kanban";

const AVATAR_STYLES = [
  "bg-indigo-600 text-white dark:bg-indigo-500",
  "bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950",
  "bg-orange-600 text-white dark:bg-orange-500 dark:text-slate-950",
];

function getAvatarStyle(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_STYLES[hash % AVATAR_STYLES.length];
}

interface CardSurfaceProps {
  card: KanbanCard;
  onDelete?: (cardId: string) => void;
  isOverlay?: boolean;
}

/** Presentational card surface shared by sortable items and drag overlay. */
export function CardSurface({
  card,
  onDelete,
  isOverlay = false,
}: CardSurfaceProps) {
  const avatarStyle = getAvatarStyle(card.assignee);

  return (
    <article
      data-testid={`card-${card.id}`}
      className={`group relative rounded-xl border bg-[var(--bg-card)] p-3.5 transition-all ${
        isOverlay
          ? "border-indigo-500 shadow-2xl ring-2 ring-indigo-500/25 rotate-[1.5deg] cursor-grabbing"
          : "border-[var(--border-subtle)] shadow-xs hover:border-[var(--border-strong)] hover:shadow-md cursor-grab active:cursor-grabbing"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          <GripVertical
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
          />
          <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)] break-words">
            {card.title}
          </h3>
        </div>

        {onDelete && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onDelete(card.id)}
            aria-label={`Delete card ${card.title}`}
            className="shrink-0 rounded-md p-1 text-[var(--text-muted)] opacity-70 transition-all hover:bg-orange-500/12 hover:text-orange-600 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-orange-500 dark:hover:text-orange-400 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="mt-2 pl-5.5 text-xs leading-relaxed text-[var(--text-secondary)] break-words">
          {card.details}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2 pl-5.5 pt-2.5 border-t border-[var(--border-subtle)]">
        <span
          aria-hidden="true"
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tracking-tight ${avatarStyle}`}
        >
          {getInitials(card.assignee)}
        </span>
        <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
          {card.assignee}
        </span>
      </div>
    </article>
  );
}

interface SortableKanbanCardProps {
  card: KanbanCard;
  onDelete: (cardId: string) => void;
}

/** Sortable draggable wrapper around a Kanban card. */
export function SortableKanbanCard({
  card,
  onDelete,
}: SortableKanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="rounded-xl border-2 border-dashed border-indigo-400/70 bg-indigo-500/5 p-3.5 opacity-60"
      >
        <div className="opacity-0 pointer-events-none">
          <CardSurface card={card} />
        </div>
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <CardSurface card={card} onDelete={onDelete} />
    </div>
  );
}
