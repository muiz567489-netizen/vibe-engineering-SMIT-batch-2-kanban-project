import { describe, expect, it } from "vitest";
import {
  createInitialBoard,
  findColumnId,
  getInitials,
  kanbanReducer,
} from "./kanban";

describe("kanban domain model", () => {
  it("creates one board with 5 fixed columns and preloaded dummy cards", () => {
    const board = createInitialBoard();
    expect(board.columns).toHaveLength(5);
    expect(Object.keys(board.cards).length).toBeGreaterThanOrEqual(5);

    for (const card of Object.values(board.cards)) {
      expect(card.title.length).toBeGreaterThan(0);
      expect(card.details.length).toBeGreaterThan(0);
      expect(card.assignee.length).toBeGreaterThan(0);
    }
  });

  it("returns independent copies on createInitialBoard", () => {
    const first = createInitialBoard();
    const second = createInitialBoard();
    first.columns[0].title = "Changed";
    expect(second.columns[0].title).not.toBe("Changed");
  });

  it("renames a column and ignores blank names", () => {
    const board = createInitialBoard();
    const renamed = kanbanReducer(board, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "  Triage  ",
    });
    expect(renamed.columns[0].title).toBe("Triage");

    const unchanged = kanbanReducer(renamed, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "   ",
    });
    expect(unchanged.columns[0].title).toBe("Triage");
  });

  it("adds a card with title, details, and assignee to the specified column", () => {
    const board = createInitialBoard();
    const next = kanbanReducer(board, {
      type: "ADD_CARD",
      columnId: "col-ready",
      title: "Write integration specs",
      details: "Cover drag-and-drop and column renaming.",
      assignee: "Alex Rivera",
    });

    const readyCol = next.columns.find((c) => c.id === "col-ready")!;
    expect(readyCol.cardIds).toHaveLength(3);
    const addedId = readyCol.cardIds[2];
    expect(next.cards[addedId]).toEqual({
      id: addedId,
      title: "Write integration specs",
      details: "Cover drag-and-drop and column renaming.",
      assignee: "Alex Rivera",
    });
  });

  it("rejects adding a card without a title or assignee", () => {
    const board = createInitialBoard();
    const noTitle = kanbanReducer(board, {
      type: "ADD_CARD",
      columnId: "col-ready",
      title: "   ",
      details: "Some details",
      assignee: "Alex Rivera",
    });
    expect(noTitle).toBe(board);

    const noAssignee = kanbanReducer(board, {
      type: "ADD_CARD",
      columnId: "col-ready",
      title: "Valid title",
      details: "Some details",
      assignee: " ",
    });
    expect(noAssignee).toBe(board);
  });

  it("deletes a card from both cards map and its column", () => {
    const board = createInitialBoard();
    const next = kanbanReducer(board, {
      type: "DELETE_CARD",
      cardId: "card-1",
    });

    expect(next.cards["card-1"]).toBeUndefined();
    expect(next.columns[0].cardIds).not.toContain("card-1");
  });

  it("moves a card across columns onto a column container or another card", () => {
    const board = createInitialBoard();
    const movedOverCard = kanbanReducer(board, {
      type: "MOVE_CARD",
      activeCardId: "card-1",
      overId: "card-3",
    });

    expect(movedOverCard.columns[0].cardIds).toEqual(["card-2"]);
    expect(movedOverCard.columns[1].cardIds).toEqual([
      "card-1",
      "card-3",
      "card-4",
    ]);

    const movedToColumnEnd = kanbanReducer(movedOverCard, {
      type: "MOVE_CARD",
      activeCardId: "card-2",
      overId: "col-done",
    });

    expect(movedToColumnEnd.columns[0].cardIds).toEqual([]);
    expect(movedToColumnEnd.columns[4].cardIds).toEqual([
      "card-9",
      "card-10",
      "card-2",
    ]);
  });

  it("reorders cards within the same column", () => {
    const board = createInitialBoard();
    const reordered = kanbanReducer(board, {
      type: "MOVE_CARD",
      activeCardId: "card-1",
      overId: "card-2",
    });

    expect(reordered.columns[0].cardIds).toEqual(["card-2", "card-1"]);
  });

  it("resolves column IDs and computes assignee initials", () => {
    const board = createInitialBoard();
    expect(findColumnId(board, "col-review")).toBe("col-review");
    expect(findColumnId(board, "card-7")).toBe("col-review");
    expect(findColumnId(board, "unknown")).toBeNull();

    expect(getInitials("Elena Vance")).toBe("EV");
    expect(getInitials("Marcus")).toBe("MA");
    expect(getInitials("")).toBe("?");
  });
});
