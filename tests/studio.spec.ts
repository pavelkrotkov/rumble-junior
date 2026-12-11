import { test, expect, type Page } from "@playwright/test";
const shot = (p: Page, n: string) =>
  p.screenshot({ path: "docs/screenshots/" + n + ".png" });
const action = (p: Page, k: string) => p.locator('[data-action="' + k + '"]');
test("parent previews, completes and repeats a lesson; progress survives reload", async ({
  page: p,
}) => {
  await p.goto("/");
  await shot(p, "library");
  await action(p, "preview-W01-S01").click();
  await shot(p, "preview");
  await action(p, "go").click();
  await action(p, "full").click();
  expect(await p.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await action(p, "pause").click();
  await expect(action(p, "pause")).toHaveText("Resume");
  await action(p, "pause").click();
  await action(p, "next").click();
  await action(p, "next").click();
  await expect(p.locator("video")).toBeVisible();
  await expect
    .poll(() =>
      p.locator("video").evaluate((el) => (el as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0);
  await shot(p, "instruction");
  await action(p, "next").click();
  while (!(await p.locator(".stage.bag").count()))
    await action(p, "next").click();
  await expect(p.locator(".ribbon strong")).toHaveText("BESIDE THE BAG");
  await expect(p.locator(".arena h1")).toHaveText("Step and freeze");
  await shot(p, "first-bag");
  expect(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true);
  while (!(await action(p, "save").count())) await action(p, "next").click();
  await p.locator("[name=mastered]").first().check();
  await p.locator("#note").fill("Steady finish");
  await shot(p, "review");
  await action(p, "save").click();
  await expect(p.getByText("SESSION SAVED")).toBeVisible();
  await action(p, "retry").click();
  await expect(p.locator(".stage.warmup")).toBeVisible();
  await action(p, "exit").click();
  await p.reload();
  await expect(p.getByText(/COMPLETED ×1/)).toBeVisible();
  expect(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("rj.history.v1")!)[0].note,
    ),
  ).toBe("Steady finish");
});
test("failed clip holds and fallback is playable without internet", async ({
  page: p,
}) => {
  await p.route("**/*", (route) =>
    route.request().url().includes("127.0.0.1") &&
    !route.request().url().includes(".mp4")
      ? route.continue()
      : route.abort(),
  );
  await p.goto("/");
  await action(p, "start-W01-S01").click();
  await action(p, "next").click();
  await action(p, "next").click();
  await expect(p.getByText(/Coach takes over/)).toBeVisible();
  await expect(p.locator("#time")).toHaveText("0:24");
  await action(p, "next").click();
  await expect(p.locator(".stage.practice")).toBeVisible();
});
test("media completion and end-to-end timed progression", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.clock.install();
  await action(p, "start-W01-S01").click();
  await p.clock.fastForward(180100);
  await expect(p.locator("video")).toBeVisible();
  await p
    .locator("video")
    .evaluate((el) => el.dispatchEvent(new Event("ended")));
  await expect(p.locator(".stage.practice")).toBeVisible();
  await p.clock.fastForward(130000);
  await expect(p.locator(".stage.transition")).toBeVisible();
  await p.clock.fastForward(30000);
  await expect(p.locator(".stage.bag")).toBeVisible();
  await p.clock.fastForward(60 * 60 * 1000);
  await expect(action(p, "save")).toBeVisible();
});
test("advanced approvals, custom durations, restart and substitutions", async ({
  page: p,
}) => {
  await p.goto("/");
  await action(p, "week-9").click();
  await action(p, "preview-W09-S01").click();
  for (const check of await p.locator("[data-skill]").all())
    await check.check();
  await p.locator("#round").selectOption("45");
  await p.locator("#rest").selectOption("45");
  await p.locator("#videos").uncheck();
  await action(p, "go").click();
  while (!(await p.locator(".stage.bag").count()))
    await action(p, "next").click();
  await expect(p.locator("#time")).toHaveText("0:45");
  for (let i = 0; i < 4; i++) await action(p, "next").click();
  await expect(p.locator(".arena h1")).toHaveText("5");
  await shot(p, "advanced-bag");
  await action(p, "easy").click();
  await expect(p.locator(".arena h1")).toHaveText("Parade march");
  await action(p, "restart").click();
  await expect(p.locator(".stage.warmup")).toBeVisible();
});
test("online coach film falls back after the official API fails", async ({
  page: p,
}) => {
  await p.route("https://www.youtube.com/**", (route) => route.abort());
  await p.goto("/");
  await action(p, "preview-W01-S01").click();
  await p.locator("#coachFilm").selectOption("coach-stance");
  await action(p, "go").click();
  await action(p, "next").click();
  await action(p, "next").click();
  await expect(p.getByText(/Coach takes over/)).toBeVisible();
  await expect(p.locator("#time")).toHaveText("0:47");
  await action(p, "next").click();
  await expect(p.locator(".stage.practice")).toBeVisible();
});
test("declined advanced skills use a familiar movement", async ({
  page: p,
}) => {
  await p.goto("/");
  await action(p, "week-9").click();
  await action(p, "start-W09-S01").click();
  await action(p, "go").click();
  while (!(await p.locator(".stage.bag").count()))
    await action(p, "next").click();
  await expect(p.locator(".arena h1")).toHaveText("Two rails");
});
test("every lesson opens its local film and reaches parent review", async ({
  page: p,
}) => {
  test.setTimeout(120000);
  await p.goto("/");
  await p.clock.install();
  for (let week = 1; week <= 12; week++) {
    for (let session = 1; session <= 2; session++) {
      const id = "W" + String(week).padStart(2, "0") + "-S0" + session;
      await action(p, "week-" + week).click();
      await action(p, "preview-" + id).click();
      for (const input of await p.locator("[data-skill]").all())
        await input.check();
      await action(p, "go").click();
      await p.clock.fastForward(180050);
      await expect(p.locator("video")).toHaveAttribute(
        "src",
        "/films/" + id + ".mp4",
      );
      await expect
        .poll(() =>
          p
            .locator("video")
            .evaluate((v) => (v as HTMLVideoElement).readyState),
        )
        .toBeGreaterThan(0);
      await action(p, "next").click();
      await p.clock.fastForward(3600000);
      await expect(action(p, "save")).toBeVisible();
      await action(p, "save").click();
      await action(p, "library").click();
    }
  }
  expect(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("rj.history.v1")!).length,
    ),
  ).toBe(24);
});
