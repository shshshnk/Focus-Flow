import { test, expect } from "@playwright/test";
test("mobile keyboard menu", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 760 });
  await p.goto("/");
  const btn = p.getByLabel("Open navigation");
  await btn.click();
  await expect(p.locator("aside .brand")).toBeFocused({ timeout: 2000 });
  await p.keyboard.press("Escape");
  await expect(btn).toBeFocused();
});
test("sync preferences across tabs", async ({ page: p, context }) => {
  await p.goto("/");
  const other = await context.newPage();
  await other.goto("/");
  await other.getByLabel("Toggle theme").click();
  await expect(p.locator("html")).toHaveAttribute(
    "data-theme",
    (await other.locator("html").getAttribute("data-theme")) as string,
    { timeout: 2000 },
  );
});
test("reject invalid backup, preserve settings and restore data", async ({
  page: p,
}) => {
  await p.goto("/#/settings");
  const input = p.locator("input[type=file]");
  await input.setInputFiles("package.json");
  await expect(p.getByText(/Invalid backup/)).toBeVisible();
  const download = p.waitForEvent("download");
  await p.getByText("Export backup").click();
  const path = await (await download).path();
  await p.getByLabel("Display name").fill("Taylor");
  await p.getByText("Save settings").click();
  await p.reload();
  await expect(p.getByLabel("Display name")).toHaveValue("Taylor");
  p.on("dialog", (d) => d.accept());
  await input.setInputFiles(path);
  await expect(p.getByLabel("Display name")).toHaveValue("Shashank");
});

test("damaged storage is preserved until confirmed", async ({ page: p }) => {
  await p.addInitScript(() => localStorage.setItem("focusflow.v1", "bad"));
  await p.goto("/");
  await expect(p.getByRole("alert")).toBeVisible();
  expect(await p.evaluate(() => localStorage.getItem("focusflow.v1"))).toBe(
    "bad",
  );
});
test("dark mobile and light desktop screenshots", async ({ page: p }, info) => {
  for (const [width, height, colorScheme] of [
    [1440, 1000, "light"],
    [390, 844, "dark"],
    [768, 1024, "light"],
  ] as const) {
    await p.setViewportSize({ width, height });
    await p.emulateMedia({ colorScheme });
    await p.goto("/");
    await p.locator(".recharts-surface").first().waitFor({ state: "attached" });
    await p.evaluate(() => document.fonts.ready);
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await p.screenshot({
      path: info.outputPath(width + ".png"),
      fullPage: true,
      animations: "disabled",
    });
  }
});
