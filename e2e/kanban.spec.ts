import { expect, test } from "@playwright/test";

test.describe("Strata Kanban Board E2E", () => {
  test("renders initial board with 5 fixed columns and dummy data", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Strata" })).toBeVisible();
    await expect(page.getByText("10 tasks")).toBeVisible();

    for (const colTitle of [
      "Backlog",
      "Ready",
      "In Progress",
      "In Review",
      "Done",
    ]) {
      await expect(
        page.getByRole("heading", { name: colTitle })
      ).toBeVisible();
    }

    await expect(page.getByText("Define Q3 telemetry schema")).toBeVisible();
    await expect(page.getByText("Elena Vance").first()).toBeVisible();
  });

  test("renames a column and cancels with Escape", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Backlog", exact: true }).click();
    const input = page.getByRole("textbox", {
      name: "Column name for Backlog",
    });
    await input.fill("Triage");
    await input.press("Enter");

    await expect(page.getByRole("heading", { name: "Triage" })).toBeVisible();

    await page.getByRole("button", { name: "Ready", exact: true }).click();
    const readyInput = page.getByRole("textbox", {
      name: "Column name for Ready",
    });
    await readyInput.fill("ShouldNotSave");
    await readyInput.press("Escape");

    await expect(page.getByRole("heading", { name: "Ready" })).toBeVisible();
  });

  test("adds and deletes cards with title, details, and assignee", async ({
    page,
  }) => {
    await page.goto("/");

    const readyCol = page.getByTestId("column-col-ready");
    await readyCol.getByRole("button", { name: "Add card to Ready" }).click();

    await readyCol.getByLabel("Card title").fill("Launch readiness review");
    await readyCol
      .getByLabel("Task details")
      .fill("Run final smoke tests before rollout.");
    await readyCol.getByLabel("Responsible person").fill("Jordan Lee");
    await readyCol.getByRole("button", { name: "Add card" }).click();

    await expect(
      readyCol.getByText("Launch readiness review")
    ).toBeVisible();
    await expect(
      readyCol.getByText("Run final smoke tests before rollout.")
    ).toBeVisible();
    await expect(readyCol.getByText("Jordan Lee")).toBeVisible();
    await expect(page.getByText("11 tasks")).toBeVisible();

    await page
      .getByRole("button", { name: "Delete card Launch readiness review" })
      .click();

    await expect(
      readyCol.getByText("Launch readiness review")
    ).not.toBeVisible();
    await expect(page.getByText("10 tasks")).toBeVisible();
  });

  test("moves a card between columns via drag-and-drop", async ({ page }) => {
    await page.goto("/");

    const sourceCol = page.getByTestId("column-col-backlog");
    const targetCol = page.getByTestId("column-col-progress");
    const card = sourceCol.getByTestId("card-card-2");

    const cardBox = await card.boundingBox();
    const targetBox = await targetCol.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(targetBox).not.toBeNull();

    const startX = cardBox!.x + cardBox!.width / 2;
    const startY = cardBox!.y + cardBox!.height / 2;
    const endX = targetBox!.x + targetBox!.width / 2;
    const endY = targetBox!.y + targetBox!.height / 2;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 12, startY + 12, { steps: 5 });
    await page.mouse.move(endX, endY, { steps: 20 });
    await page.mouse.up();

    await expect(
      targetCol.getByText("Audit design token contrast")
    ).toBeVisible();
    await expect(
      sourceCol.getByText("Audit design token contrast")
    ).not.toBeVisible();
  });

  test("switches between Day and Night modes and resets state on reload", async ({
    page,
  }) => {
    await page.goto("/");

    const html = page.locator("html");
    const body = page.locator("body");
    await expect(html).not.toHaveClass(/dark/);
    await expect(body).toHaveCSS("background-color", "rgb(244, 246, 251)");

    await page.getByRole("button", { name: "Switch to night mode" }).click();
    await expect(html).toHaveClass(/dark/);
    await expect(body).toHaveCSS("background-color", "rgb(9, 13, 22)");

    await page.getByRole("button", { name: "Switch to day mode" }).click();
    await expect(html).not.toHaveClass(/dark/);
    await expect(body).toHaveCSS("background-color", "rgb(244, 246, 251)");

    await page
      .getByRole("button", { name: "Delete card Define Q3 telemetry schema" })
      .click();
    await expect(page.getByText("9 tasks")).toBeVisible();

    await page.reload();
    await expect(page.getByText("10 tasks")).toBeVisible();
    await expect(page.getByText("Define Q3 telemetry schema")).toBeVisible();
  });
});
