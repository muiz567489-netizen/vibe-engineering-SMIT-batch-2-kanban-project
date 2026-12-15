import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { KanbanBoard } from "./KanbanBoard";

describe("KanbanBoard UI", () => {
  it("renders Strata header, 5 fixed columns, and initial dummy cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("heading", { name: "Strata" })).toBeInTheDocument();
    expect(screen.getByText("10 tasks")).toBeInTheDocument();

    const columnTitles = ["Backlog", "Ready", "In Progress", "In Review", "Done"];
    for (const title of columnTitles) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }

    expect(screen.getByText("Define Q3 telemetry schema")).toBeInTheDocument();
    expect(screen.getAllByText("Elena Vance").length).toBeGreaterThan(0);
  });

  it("toggles between Day and Night modes", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const toggle = screen.getByRole("button", { name: "Switch to night mode" });
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(toggle);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      screen.getByRole("button", { name: "Switch to day mode" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Switch to day mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("renames a column inline and supports Escape to cancel", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: "Backlog" }));
    const input = screen.getByRole("textbox", {
      name: "Column name for Backlog",
    });
    await user.clear(input);
    await user.type(input, "Intake{Enter}");

    expect(screen.getByRole("heading", { name: "Intake" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Backlog" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Intake" }));
    const cancelInput = screen.getByRole("textbox", {
      name: "Column name for Intake",
    });
    await user.clear(cancelInput);
    await user.type(cancelInput, "Discard{Escape}");

    expect(screen.getByRole("heading", { name: "Intake" })).toBeInTheDocument();
  });

  it("adds a new card with title, details, and responsible person", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const readyCol = screen.getByTestId("column-col-ready");
    await user.click(
      within(readyCol).getByRole("button", { name: "Add card to Ready" })
    );

    await user.type(
      within(readyCol).getByLabelText("Card title"),
      "Implement dark palette"
    );
    await user.type(
      within(readyCol).getByLabelText("Task details"),
      "Tune obsidian slate and indigo contrast."
    );
    await user.type(
      within(readyCol).getByLabelText("Responsible person"),
      "Nadia Brooks"
    );
    await user.click(within(readyCol).getByRole("button", { name: "Add card" }));

    expect(within(readyCol).getByText("Implement dark palette")).toBeInTheDocument();
    expect(
      within(readyCol).getByText("Tune obsidian slate and indigo contrast.")
    ).toBeInTheDocument();
    expect(within(readyCol).getByText("Nadia Brooks")).toBeInTheDocument();
    expect(screen.getByText("11 tasks")).toBeInTheDocument();
  });

  it("deletes a card from its column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    expect(screen.getByText("Define Q3 telemetry schema")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: "Delete card Define Q3 telemetry schema",
      })
    );

    expect(
      screen.queryByText("Define Q3 telemetry schema")
    ).not.toBeInTheDocument();
    expect(screen.getByText("9 tasks")).toBeInTheDocument();
  });
});
