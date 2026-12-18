export interface KanbanCard {
  id: string;
  title: string;
  details: string;
  assignee: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cardIds: string[];
}

export interface KanbanBoard {
  columns: KanbanColumn[];
  cards: Record<string, KanbanCard>;
}

export type KanbanAction =
  | { type: "LOAD_BOARD"; board: KanbanBoard }
  | { type: "RENAME_COLUMN"; columnId: string; title: string }
  | {
      type: "ADD_CARD";
      columnId: string;
      title: string;
      details: string;
      assignee: string;
    }
  | { type: "DELETE_CARD"; cardId: string }
  | { type: "MOVE_CARD"; activeCardId: string; overId: string };

const INITIAL_CARDS: KanbanCard[] = [
  {
    id: "card-1",
    title: "Define Q3 telemetry schema",
    details: "Align event naming conventions across checkout and onboarding flows.",
    assignee: "Elena Vance",
  },
  {
    id: "card-2",
    title: "Audit design token contrast",
    details: "Verify WCAG AA contrast ratios for all day and night surface pairs.",
    assignee: "Marcus Chen",
  },
  {
    id: "card-3",
    title: "Draft API rate-limit spec",
    details: "Document burst thresholds and standard 429 retry headers.",
    assignee: "Priya Patel",
  },
  {
    id: "card-4",
    title: "Refactor notification queue",
    details: "Batch outbound digest emails to reduce worker queue latency.",
    assignee: "David Kim",
  },
  {
    id: "card-5",
    title: "Build interactive board header",
    details: "Implement crisp workspace navigation and instant theme toggle.",
    assignee: "Sofia Alvarez",
  },
  {
    id: "card-6",
    title: "Optimize asset bundling",
    details: "Trim unused icon chunks and measure initial route payload size.",
    assignee: "Marcus Chen",
  },
  {
    id: "card-7",
    title: "Review webhook signature check",
    details: "Confirm constant-time HMAC verification on inbound events.",
    assignee: "Priya Patel",
  },
  {
    id: "card-8",
    title: "Verify mobile column scrolling",
    details: "Ensure smooth horizontal snap scrolling across viewports.",
    assignee: "Sofia Alvarez",
  },
  {
    id: "card-9",
    title: "Publish release checklist",
    details: "Finalize smoke-test steps for staging promotion.",
    assignee: "Elena Vance",
  },
  {
    id: "card-10",
    title: "Configure CI test pipeline",
    details: "Run unit and Playwright integration suites on pull requests.",
    assignee: "David Kim",
  },
];

const INITIAL_COLUMNS: KanbanColumn[] = [
  { id: "col-backlog", title: "Backlog", cardIds: ["card-1", "card-2"] },
  { id: "col-ready", title: "Ready", cardIds: ["card-3", "card-4"] },
  { id: "col-progress", title: "In Progress", cardIds: ["card-5", "card-6"] },
  { id: "col-review", title: "In Review", cardIds: ["card-7", "card-8"] },
  { id: "col-done", title: "Done", cardIds: ["card-9", "card-10"] },
];

/** Create a fresh copy of the default 5-column Kanban board with sample cards. */
export function createInitialBoard(): KanbanBoard {
  const cards: Record<string, KanbanCard> = {};
  for (const card of INITIAL_CARDS) {
    cards[card.id] = { ...card };
  }

  return {
    columns: INITIAL_COLUMNS.map((col) => ({
      ...col,
      cardIds: [...col.cardIds],
    })),
    cards,
  };
}

/** Locate the column ID that matches a column ID directly or holds a given card ID. */
export function findColumnId(board: KanbanBoard, id: string): string | null {
  if (board.columns.some((col) => col.id === id)) {
    return id;
  }
  const found = board.columns.find((col) => col.cardIds.includes(id));
  return found ? found.id : null;
}

/** Extract up to two uppercase initials from a person's name for avatar badges. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function generateCardId(cards: Record<string, KanbanCard>): string {
  let index = Object.keys(cards).length + 1;
  while (cards[`card-${index}`]) {
    index += 1;
  }
  return `card-${index}-${Date.now().toString(36)}`;
}

function renameColumn(
  state: KanbanBoard,
  columnId: string,
  rawTitle: string
): KanbanBoard {
  const title = rawTitle.trim();
  if (!title) return state;

  return {
    ...state,
    columns: state.columns.map((col) =>
      col.id === columnId ? { ...col, title } : col
    ),
  };
}

function addCard(
  state: KanbanBoard,
  columnId: string,
  rawTitle: string,
  rawDetails: string,
  rawAssignee: string
): KanbanBoard {
  const title = rawTitle.trim();
  const details = rawDetails.trim();
  const assignee = rawAssignee.trim();
  if (!title || !assignee) return state;

  const targetExists = state.columns.some((col) => col.id === columnId);
  if (!targetExists) return state;

  const id = generateCardId(state.cards);
  const newCard: KanbanCard = { id, title, details, assignee };

  return {
    columns: state.columns.map((col) =>
      col.id === columnId ? { ...col, cardIds: [...col.cardIds, id] } : col
    ),
    cards: {
      ...state.cards,
      [id]: newCard,
    },
  };
}

function deleteCard(state: KanbanBoard, cardId: string): KanbanBoard {
  if (!state.cards[cardId]) return state;

  const restCards = { ...state.cards };
  delete restCards[cardId];

  return {
    columns: state.columns.map((col) => ({
      ...col,
      cardIds: col.cardIds.filter((id) => id !== cardId),
    })),
    cards: restCards,
  };
}

function moveCard(
  state: KanbanBoard,
  activeCardId: string,
  overId: string
): KanbanBoard {
  if (activeCardId === overId) return state;

  const sourceColId = findColumnId(state, activeCardId);
  const targetColId = findColumnId(state, overId);
  if (!sourceColId || !targetColId) return state;

  const sourceCol = state.columns.find((col) => col.id === sourceColId)!;
  const targetCol = state.columns.find((col) => col.id === targetColId)!;

  if (sourceColId === targetColId) {
    const oldIndex = sourceCol.cardIds.indexOf(activeCardId);
    const newIndex =
      overId === targetColId
        ? sourceCol.cardIds.length - 1
        : sourceCol.cardIds.indexOf(overId);

    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
      return state;
    }

    const updatedIds = [...sourceCol.cardIds];
    const [moved] = updatedIds.splice(oldIndex, 1);
    updatedIds.splice(newIndex, 0, moved);

    return {
      ...state,
      columns: state.columns.map((col) =>
        col.id === sourceColId ? { ...col, cardIds: updatedIds } : col
      ),
    };
  }

  const nextSourceIds = sourceCol.cardIds.filter((id) => id !== activeCardId);
  const nextTargetIds = [...targetCol.cardIds];
  const overIndex =
    overId === targetColId
      ? nextTargetIds.length
      : nextTargetIds.indexOf(overId);
  const insertAt = overIndex >= 0 ? overIndex : nextTargetIds.length;
  nextTargetIds.splice(insertAt, 0, activeCardId);

  return {
    ...state,
    columns: state.columns.map((col) => {
      if (col.id === sourceColId) return { ...col, cardIds: nextSourceIds };
      if (col.id === targetColId) return { ...col, cardIds: nextTargetIds };
      return col;
    }),
  };
}

/** Pure state reducer for all board mutations. */
export function kanbanReducer(
  state: KanbanBoard,
  action: KanbanAction
): KanbanBoard {
  switch (action.type) {
    case "LOAD_BOARD":
      return action.board;
    case "RENAME_COLUMN":
      return renameColumn(state, action.columnId, action.title);
    case "ADD_CARD":
      return addCard(
        state,
        action.columnId,
        action.title,
        action.details,
        action.assignee
      );
    case "DELETE_CARD":
      return deleteCard(state, action.cardId);
    case "MOVE_CARD":
      return moveCard(state, action.activeCardId, action.overId);
  }
}
