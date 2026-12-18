"use client";

import { useEffect, useMemo, useReducer, useState } from "react";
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
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { KanbanBoard as BoardData } from "@/lib/kanban";
import { supabase } from "@/lib/supabase";

interface KanbanBoardProps { userEmail?: string; onSignOut?: () => Promise<unknown>; }

/** Top-level interactive Kanban board with Day/Night theme and drag-and-drop. */
export function KanbanBoard({ userEmail = "", onSignOut = async () => {}, }: KanbanBoardProps) {
  const [board, dispatch] = useReducer(
    kanbanReducer,
    undefined,
    createInitialBoard
  );
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("day");
  const [query, setQuery] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [boardReady, setBoardReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Loading board…");

  useEffect(() => {
    let alive = true;
    async function loadBoard() {
      const client = supabase;
      if (!client) return;
      const { data, error } = await client.from("kanban_boards").select("board").maybeSingle();
      if (!alive) return;
      if (error) setSaveStatus(`Could not load board: ${error.message}`);
      else if (data?.board) dispatch({ type: "LOAD_BOARD", board: data.board as BoardData });
      setBoardReady(true);
    }
    void loadBoard();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!boardReady || !client) return;
    const timer = window.setTimeout(async () => {
      setSaveStatus("Saving…");
      const { data: { user } } = await client.auth.getUser();
      if (!user) return;
      const { error } = await client.from("kanban_boards").upsert({ user_id: user.id, board }, { onConflict: "user_id" });
      setSaveStatus(error ? `Save failed: ${error.message}` : "All changes saved");
    }, 450);
    return () => window.clearTimeout(timer);
  }, [board, boardReady]);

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
  const assignees = useMemo(
    () => [...new Set(Object.values(board.cards).map((card) => card.assignee))].sort(),
    [board.cards]
  );
  const completedCards = board.columns.find((column) => column.id === "col-done")?.cardIds.length ?? 0;
  const progress = totalCards ? Math.round((completedCards / totalCards) * 100) : 0;
  const hasFilters = query.trim() !== "" || assigneeFilter !== "all";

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

          <div className="flex items-center gap-3">
          <span className="hidden text-xs text-[var(--text-muted)] sm:inline" role="status">{saveStatus}</span>
          <span className="hidden text-xs text-[var(--text-secondary)] md:inline">{userEmail}</span>
          <button type="button" onClick={() => void onSignOut()} className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-column)]">Sign out</button>
          <ThemeToggle
            theme={theme}
            onToggle={() =>
              setTheme((prev) => (prev === "day" ? "night" : "day"))
            }
          />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-6">
        <section aria-label="Board overview" className="mb-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div className="mb-4 min-w-48 sm:mb-0">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Board progress</span><span>{completedCards} of {totalCards} complete</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-column)]" role="progressbar" aria-label="Board completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-teal-600 transition-all dark:bg-teal-400" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:justify-end">
            <label className="relative flex-1 sm:max-w-xs">
              <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks or details…" aria-label="Search tasks" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-indigo)] focus:ring-2 focus:ring-indigo-500/15" />
            </label>
            <label className="relative flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--text-muted)]">
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only">Filter by assignee</span>
              <select aria-label="Filter by assignee" value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="min-w-28 bg-transparent text-sm text-[var(--text-primary)] outline-none">
                <option value="all">All people</option>{assignees.map((assignee) => <option key={assignee} value={assignee}>{assignee}</option>)}
              </select>
            </label>
            {hasFilters && <button type="button" onClick={() => { setQuery(""); setAssigneeFilter("all"); }} className="inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-column)]"><X aria-hidden="true" className="h-4 w-4" />Clear</button>}
          </div>
        </section>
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
                .filter((card) => Boolean(card) && (assigneeFilter === "all" || card.assignee === assigneeFilter) && `${card.title} ${card.details} ${card.assignee}`.toLowerCase().includes(query.trim().toLowerCase()));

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
