import { test, expect } from "@playwright/test";
import {
  playPlaylist,
  pausePlayer,
  isTV,
} from "../scripts/tv-music/player.mjs";
test("official-player control adapter starts, pauses, resumes and rejects a wrong output", async ({
  page,
}) => {
  const id = "037e2205-14e3-44fc-9b7c-a811ec2dc58f",
    url = "https://tidal.com/playlist/" + id;
  const route = { airplay: true, uid: "living-room" };
  expect(isTV(route, "basement")).toBe(false);
  expect(isTV({ airplay: false, uid: "basement" }, "basement")).toBe(false);
  await expect(playPlaylist(page, url, () => false, "")).rejects.toThrow(
    "basement TV",
  );
  await page.route(url, (r) =>
    r.fulfill({
      contentType: "text/html",
      body: `<video muted src="/demo.mp4"></video><button data-test="play-all">Play</button><footer><button aria-label="Play">Play</button></footer><script>const v=document.querySelector('video'), b=document.querySelector('footer button');document.querySelector('[data-test=play-all]').onclick=()=>v.play();b.onclick=()=>v.paused?v.play():v.pause();v.addEventListener('play',()=>b.setAttribute('aria-label','Pause'));v.addEventListener('pause',()=>b.setAttribute('aria-label','Play'));</script>`,
    }),
  );
  await page.route("https://tidal.com/demo.mp4", (r) =>
    r.fulfill({ path: "public/films/W01-S01.mp4", contentType: "video/mp4" }),
  );
  const ready = () => isTV({ airplay: true, uid: "basement" }, "basement");
  expect(await playPlaylist(page, url, ready, "")).toBe(id);
  await pausePlayer(page);
  expect(await page.locator("video").evaluate((v) => v.paused)).toBe(true);
  expect(await playPlaylist(page, url, ready, id)).toBe(id);
});
test("paired phone sends music commands to the display independently of lesson navigation", async ({
  page: tv,
  browser,
}) => {
  const calls: string[] = [];
  await tv.exposeBinding("studioMusic", (_source, action: string) => {
    if (action !== "status") calls.push(action);
    return {
      available: true,
      ready: true,
      output: "Basement TV",
      message: "TV ready",
      confirmable: false,
    };
  });
  await tv.goto("/tv");
  await expect(tv.locator("#pair-display")).toContainText(/[A-F0-9]{8}$/);
  const phone = await browser.newPage();
  try {
    await phone.goto(
      "http://127.0.0.1:4186/remote#" +
        (await tv.locator("#pair-display").innerText()).slice(-8),
    );
    await phone.locator("#music-play").click();
    await expect.poll(() => calls).toEqual(["play"]);
    await phone.locator("[data-remote=start-W01-S01]").click();
    await phone.locator("[data-remote=next]").click();
    await phone.locator("#music-pause").click();
    await expect.poll(() => calls).toEqual(["play", "pause"]);
    await expect(tv.locator(".arena h1")).toHaveText("Soft stamps");
    expect(await phone.locator("audio,video,iframe").count()).toBe(0);
  } finally {
    await phone.close();
  }
});
