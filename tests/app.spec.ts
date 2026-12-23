import { test, expect } from "@playwright/test";
test("tasks, persistence and theme", async ({ page: p }) => {
  await p.goto("/");
  await p.getByText("New task", { exact: true }).first().click();
  await p.getByLabel("Task title").fill("Review limits");
  await p.getByText("Save task").click();
  await p.reload();
  await p.getByLabel("Edit Review limits").click();
  await p.getByLabel("Task title").fill("Review derivatives");
  await p.getByText("Save task").click();
  await p.getByLabel("Complete Review derivatives").check();
  await p.getByLabel("Toggle theme").click();
  const theme = await p.locator("html").getAttribute("data-theme");
  await p.reload();
  await expect(p.locator("html")).toHaveAttribute("data-theme", theme!);
  await expect(p.getByLabel("Complete Review derivatives")).toBeChecked();
  p.on("dialog", (d) => d.accept());
  await p.getByLabel("Delete Review derivatives").click();
  await expect(p.getByText("Review derivatives")).toHaveCount(0);
});
test("mobile manual session and analytics", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 });
  await p.goto("/#/history");
  await p.getByText("Log session").click();
  await p.getByLabel("Subject").fill("Biology");
  await p.getByText("Save session").click();
  await p.goto("/#/analytics");
  await expect(p.getByText("Biology")).toBeVisible();
  for (const route of [
    "analytics",
    "tasks",
    "timer",
    "settings",
    "history",
    "",
  ]) {
    await p.goto("/#/" + route);
    await p.waitForTimeout(250);
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  }
});
test("focus persists, pauses and finishes once", async ({ page: p }) => {
  await p.clock.install();
  await p.goto("/#/timer");
  await p.getByText("Start focus").click();
  await p.clock.fastForward(60000);
  await p.getByText("Pause").click();
  await p.reload();
  await p.getByText("Resume").click();
  await p.clock.fastForward(1450000);
  await expect(p.getByText("Start break")).toBeVisible();
  await p.reload();
  await p.goto("/#/history");
  await expect(p.getByText("Focus session", { exact: true })).toHaveCount(1);
});
