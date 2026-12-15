"use client";

import { useEffect, useReducer, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  createInitialBoard,
  findColumnId,
  kanbanReducer,
} from "@/lib/kanban";
import { CardSurface } from "./KanbanCardItem";
import { KanbanColumn } from "./KanbanColumn";
import { ThemeToggle, type ThemeMode } from "./ThemeToggle";

/** Top-level interactive Kanban board with Day/Night theme and drag-and-drop. */
export function KanbanBoard() {
  const [board, dispatch] = useReducer(
    kanbanReducer,
    undefined,
    createInitialBoard
  );
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("day");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "night");
  }, [theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeColId = findColumnId(board, activeId);
    const overColId = findColumnId(board, overId);

    if (!activeColId || !overColId || activeColId === overColId) return;

    dispatch({ type: "MOVE_CARD", activeCardId: activeId, overId });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCardId(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId !== overId) {
      dispatch({ type: "MOVE_CARD", activeCardId: activeId, overId });
    }
  }

  const activeCard = activeCardId ? board.cards[activeCardId] : null;
  const totalCards = Object.keys(board.cards).length;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <svg
              width="30"
              height="30"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="3"
                y="5"
                width="26"
                height="5.5"
                rx="2.75"
                className="fill-indigo-600 dark:fill-indigo-400"
              />
              <rect
                x="3"
                y="13.25"
                width="20"
                height="5.5"
                rx="2.75"
                className="fill-teal-600 dark:fill-teal-400"
              />
              <rect
                x="3"
                y="21.5"
                width="14"
                height="5.5"
                rx="2.75"
                className="fill-orange-600 dark:fill-orange-400"
              />
            </svg>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  Strata
                </h1>
                <span className="rounded-full bg-indigo-600/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                  {totalCards} tasks
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Delivery Workflow Board
              </p>
            </div>
          </div>

          <ThemeToggle
            theme={theme}
            onToggle={() =>
              setTheme((prev) => (prev === "day" ? "night" : "day"))
            }
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-6">
        <DndContext
          id="strata-kanban-dnd"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCardId(null)}
        >
          <div className="flex flex-1 gap-4 overflow-x-auto pb-4 items-stretch">
            {board.columns.map((column, index) => {
              const columnCards = column.cardIds
                .map((id) => board.cards[id])
                .filter(Boolean);

              return (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  cards={columnCards}
                  accentIndex={index}
                  onRenameColumn={(columnId, title) =>
                    dispatch({ type: "RENAME_COLUMN", columnId, title })
                  }
                  onAddCard={(columnId, title, details, assignee) =>
                    dispatch({
                      type: "ADD_CARD",
                      columnId,
                      title,
                      details,
                      assignee,
                    })
                  }
                  onDeleteCard={(cardId) =>
                    dispatch({ type: "DELETE_CARD", cardId })
                  }
                />
              );
            })}
          </div>

          <DragOverlay>
            {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}
