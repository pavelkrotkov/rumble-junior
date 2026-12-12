import http from "node:http";
import { cp, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, expect } from "@playwright/test";
import sirv from "sirv";
import { attachWireless } from "../scripts/wireless.mjs";

const temp = await mkdtemp(join(tmpdir(), "rj-widget-"));
const server = http.createServer(sirv("dist", { single: true }));
process.env.RJ_TV_IP = "127.0.0.1";
attachWireless(server);
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const host = "127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ channel: "chrome" });
try {
  await cp("dist/samsung", temp, { recursive: true });
  const path = join(temp, "index.html");
  await writeFile(
    path,
    (await readFile(path, "utf8")).replace(
      /data-studio="[^"]+"/,
      'data-studio="' + host + '"',
    ),
  );
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  tv.on("pageerror", (e) => errors.push(e.message));
  await tv.addInitScript(() => {
    delete window.structuredClone;
    delete Array.prototype.at;
    delete Element.prototype.replaceChildren;
  });
  await tv.goto(pathToFileURL(path).href);
  await expect(tv.locator("#pair-display")).toContainText(/[A-F0-9]{8}$/);
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await phone.goto(
    "http://" +
      host +
      "/remote#" +
      (await tv.locator("#pair-display").innerText()).slice(-8),
  );
  await phone.locator('[data-remote="start-W01-S01"]').click({ timeout: 5000 });
  await expect(tv.locator(".visual svg")).toBeVisible();
  await tv.keyboard.press("Enter");
  await expect(tv.locator('[data-action="pause"]')).toHaveText("Resume");
  await tv.keyboard.press("Enter");
  await tv.keyboard.press("ArrowRight");
  await tv.keyboard.press("ArrowRight");
  await expect
    .poll(() => tv.locator("video").evaluate((v) => v.currentTime))
    .toBeGreaterThan(0);
  await tv.keyboard.press("Escape");
  await expect(tv.locator(".weekbar")).toBeVisible();
  await tv.keyboard.press("ArrowRight");
  await expect(tv.locator("button:focus")).toHaveCount(1);
  expect(errors).toEqual([]);
  console.log(
    "Local widget / network phone / animation / Enter / arrows / local video / Return passed",
  );
} finally {
  await browser.close();
  server.close();
  await rm(temp, { recursive: true });
}
