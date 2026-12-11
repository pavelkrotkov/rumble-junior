// Only operate the official player's visible controls. The dedicated tab is owned by this studio.
const transport =
  '[data-test="footer-player"], [data-test="player-controls"], footer';
export function isTV(route, confirmed) {
  return Boolean(route?.airplay && route.uid && route.uid === confirmed);
}
export function playlistId(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" &&
      ["tidal.com", "listen.tidal.com"].includes(u.hostname)
      ? /^\/(?:browse\/)?playlist\/([a-f0-9-]{36})\/?$/.exec(u.pathname)?.[1]
      : undefined;
  } catch {
    return undefined;
  }
}
function visible(page, selector) {
  return page.locator(selector).filter({ visible: true }).first();
}
function transportButton(page, action) {
  const key = action === "pause" ? "pause" : "play";
  return page
    .locator(transport)
    .getByRole("button", { name: new RegExp("^" + key + "$", "i") })
    .filter({ visible: true })
    .first();
}
export async function pausePlayer(page) {
  const pause = transportButton(page, "pause");
  const playing = () =>
    page
      .locator("audio,video")
      .evaluateAll((els) => els.some((el) => !el.paused && !el.ended));
  if ((await playing()) || (await pause.isVisible())) {
    await pause.click({ timeout: 2500 });
    await pause.waitFor({ state: "hidden", timeout: 4000 });
    await page.waitForFunction(
      () =>
        Array.from(document.querySelectorAll("audio,video")).every(
          (el) => el.paused || el.ended,
        ),
      null,
      { timeout: 4000 },
    );
  }
  if (
    await page
      .locator("audio,video")
      .evaluateAll((els) => els.some((el) => !el.paused && !el.ended))
  )
    throw Error("TIDAL did not pause.");
}
export async function playPlaylist(page, url, canPlay, priorId) {
  const id = playlistId(url);
  if (!id) throw Error("The lesson needs a valid TIDAL playlist.");
  if (!canPlay())
    throw Error("Select and confirm the basement TV output on the Mac.");
  if (playlistId(page.url()) !== id) {
    await page.goto("https://tidal.com/playlist/" + id, {
      waitUntil: "domcontentloaded",
      timeout: 20000,
    });
  }
  await visible(
    page,
    '[data-test="play-all"],[data-test="pause-all"],[data-test="login-button"]',
  ).waitFor({ timeout: 15000 });
  if (await visible(page, '[data-test="login-button"]').isVisible())
    throw Error("Sign in to the studio TIDAL tab on the Mac.");
  const pause = transportButton(page, "pause");
  if (priorId !== id || !(await pause.isVisible())) {
    const resume = transportButton(page, "play");
    const button =
      priorId === id && (await resume.isVisible())
        ? resume
        : visible(page, '[data-test="play-all"]');
    if (!canPlay()) throw Error("TV audio disconnected.");
    await button.click({ timeout: 3500 });
  }
  await page.waitForFunction(
    () =>
      Array.from(document.querySelectorAll("audio,video")).some(
        (el) => !el.paused && !el.ended && el.readyState >= 2,
      ),
    null,
    { timeout: 7000 },
  );
  if (!canPlay()) {
    await pausePlayer(page);
    throw Error("TV audio disconnected.");
  }
  return id;
}
