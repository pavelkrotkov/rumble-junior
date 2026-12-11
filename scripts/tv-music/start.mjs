import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { homedir, networkInterfaces } from "node:os";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isTV, pausePlayer, playPlaylist } from "./player.mjs";

const address = networkInterfaces().en0?.find(
  (a) => a.family === "IPv4",
)?.address;
const studio = new URL(process.argv[2] || "http://" + address + ":4173/tv");
const folder = path.join(
  homedir(),
  "Library/Application Support/Rumble Junior",
);
await mkdir(folder, { recursive: true });
const settings = path.join(folder, "tv-output.json");
let confirmed = "";
try {
  confirmed = JSON.parse(await readFile(settings, "utf8")).uid;
} catch {
  /* First use. */
}
const browser = await chromium.launchPersistentContext(
  path.join(folder, "Music Chrome"),
  { channel: "chrome", headless: false, viewport: null },
);
const display = browser.pages()[0] ?? (await browser.newPage()),
  player = await browser.newPage();
let route = {},
  message = "",
  priorId = "",
  busy = false,
  generation = 0;
const ready = () => isTV(route, confirmed);
const status = () => ({
  available: true,
  ready: ready(),
  confirmable: !!route.airplay && !ready(),
  output: route.name || "No output",
  message:
    message ||
    (ready()
      ? "TV output ready."
      : "Select the basement TV in macOS Sound → Output."),
});
const watch = spawn(
  process.env.RJ_OUTPUT_MONITOR || "/usr/bin/swift",
  process.env.RJ_OUTPUT_MONITOR
    ? []
    : [fileURLToPath(new URL("./output.swift", import.meta.url))],
  { stdio: ["ignore", "pipe", "inherit"] },
);
async function changeRoute(next) {
  const wasReady = ready();
  route = next;
  message = "";
  if (wasReady && !ready()) {
    generation++;
    // Close the player on route loss, including if a play request is still loading.
    priorId = "";
    await player.goto("about:blank").catch(() => {});
    message = "TV output disconnected. Playback stopped.";
  }
}
createInterface({ input: watch.stdout }).on("line", (line) => {
  try {
    void changeRoute(JSON.parse(line));
  } catch {
    void changeRoute({});
  }
});
watch.on("exit", () => void changeRoute({}));
function trusted(source) {
  return source.frame === display.mainFrame() && display.url() === studio.href;
}
await display.exposeBinding("studioMusic", async (source, action, url) => {
  if (!trusted(source)) return;
  if (action === "status") return status();
  if (action === "confirm" && route.airplay && url === route.name) {
    confirmed = route.uid;
    await writeFile(settings, JSON.stringify({ uid: confirmed }), {
      mode: 0o600,
    });
    message = "";
    return status();
  }
  if (action === "pause" && busy) {
    generation++;
    await player.goto("about:blank");
    priorId = "";
    message = "Music stopped.";
    return status();
  }
  if (!["play", "pause"].includes(action) || busy) return status();
  busy = true;
  const request = ++generation;
  try {
    if (action === "pause") {
      await pausePlayer(player);
      message = "Music paused.";
    } else {
      priorId = await playPlaylist(
        player,
        url,
        () => ready() && generation === request,
        priorId,
      );
      message = "Music playing through " + route.name + ".";
    }
  } catch (err) {
    if (action === "pause" || String(err.message).includes("Timeout")) {
      await player.goto("about:blank").catch(() => {});
      priorId = "";
    }
    if (request === generation)
      message = String(err.message).includes("Timeout")
        ? "TIDAL did not confirm playback. Check its tab on the Mac."
        : err.message;
  } finally {
    busy = false;
  }
  return status();
});
await player
  .goto("https://tidal.com/playlist/037e2205-14e3-44fc-9b7c-a811ec2dc58f", {
    waitUntil: "domcontentloaded",
    timeout: 15000,
  })
  .catch(() => {});
await display.goto(studio.href);
await display.bringToFront();
console.log(
  "Studio window ready. Mirror this Mac to the TV and select its AirPlay sound output.",
);
browser.on("close", () => watch.kill());
