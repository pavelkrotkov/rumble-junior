import { youtube } from "./youtube";
import type { Film } from "./data";
export interface Controls {
  pause(): void;
  play(): void;
  destroy(): void;
}
export function playFilm(
  host: HTMLElement,
  v: Film,
  active: () => boolean,
  time: (n: number) => void,
  end: () => void,
): Controls {
  const fail = () => {
    host.replaceChildren();
    const image = document.createElement("img");
    image.src = v.fallback;
    image.alt = "Practice station diagram";
    const p = document.createElement("p");
    p.textContent = "Coach takes over. Demonstrate once, then press Next.";
    host.append(image, p);
  };
  if (v.kind === "youtube") return youtube(host, v, active, time, end, fail);
  const el = document.createElement("video");
  el.muted = true;
  el.playsInline = true;
  el.controls = true;
  el.src = v.src;
  el.onloadedmetadata = () => {
    el.currentTime = v.start;
  };
  el.ontimeupdate = () => {
    time(el.currentTime - v.start);
    if (el.currentTime >= v.end && active()) end();
  };
  el.onended = () => {
    if (active()) end();
  };
  el.onerror = fail;
  host.append(el);
  const play = () => {
    void el.play().catch(() => {
      el.controls = true;
    });
  };
  if (active()) play();
  return {
    pause: () => el.pause(),
    play,
    destroy: () => {
      el.onended = null;
      el.ontimeupdate = null;
      el.onerror = null;
      el.pause();
      el.remove();
    },
  };
}
