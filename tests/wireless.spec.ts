import { test, expect } from "@playwright/test";
test("phone controls the independent TV including preview, workouts, notes and reconnect", async ({
  page: tv,
  browser,
}) => {
  await tv.goto("/tv");
  await expect(tv.locator("#pair-display")).toContainText(/[0-9A-F]{8}$/);
  const code = (await tv.locator("#pair-display").innerText()).slice(-8);
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    baseURL: "http://127.0.0.1:4186",
    isMobile: true,
    hasTouch: true,
  });
  const phone = await ctx.newPage();
  try {
    await phone.goto("/remote");
    await phone.locator("#pair-code").fill("00000000");
    await phone.getByRole("button", { name: "Pair", exact: true }).click();
    await expect(phone.locator("#connection")).toContainText("current code");
    await phone.locator("#pair-code").fill(code);
    await phone.getByRole("button", { name: "Pair", exact: true }).click();
    const control = (k: string) => phone.locator('[data-remote="' + k + '"]');
    await control("preview-W01-S01").click();
    await expect(phone.locator("#remote-cue")).toContainText("Build a stance");
    await expect(phone.locator("#pair-form")).toBeHidden();
    await control("round").selectOption("45");
    await expect(tv.locator("#round")).toHaveValue("45");
    await expect(phone.locator("#soundtrack")).toHaveAttribute(
      "href",
      /tidal.com.*playlist/,
    );
    await control("go").click();
    await expect(tv.locator(".visual svg")).toBeVisible();
    await control("pause").click();
    await expect(tv.locator("[data-action=pause]")).toHaveText("Resume");
    const paused = await tv.locator("#visual").innerHTML();
    await tv.waitForTimeout(400);
    expect(await tv.locator("#visual").innerHTML()).toBe(paused);
    await expect(control("pause")).toHaveText("Resume");
    await control("pause").click();
    await expect.poll(() => tv.locator("#visual").innerHTML()).not.toBe(paused);
    await control("next").click();
    await expect(tv.locator(".arena h1")).toHaveText("Soft stamps");
    await phone.reload();
    await expect(control("prev")).toBeVisible();
    await control("prev").click();
    await expect(tv.locator(".arena h1")).toHaveText("Two rails");
    await expect(phone.locator("#remote-heading")).toContainText("Two rails");
    await expect(phone.locator("#remote-next")).toContainText("Soft stamps");
    await expect(control("restart")).toBeHidden();
    await phone.screenshot({ path: "docs/screenshots/iphone-remote.png" });
    await tv.clock.install();
    await tv.clock.fastForward(181000);
    await expect(tv.locator("video")).toBeVisible();
    await expect(phone.locator("#remote-time")).toHaveText(/0:2[0-4]/);
    await control("next").click();
    await expect(tv.locator(".practice")).toBeVisible();
    await tv.clock.fastForward(3600000);
    await expect(control("note")).toBeVisible();
    await expect(phone.locator("#remote-cue")).toContainText("staggered base");
    await control("note").fill("Steady landing");
    await control("note").blur();
    await expect(tv.locator("#note")).toHaveValue("Steady landing");
    await control("save").click();
    await expect(tv.getByText("SESSION SAVED")).toBeVisible();
  } finally {
    await ctx.close();
  }
});
