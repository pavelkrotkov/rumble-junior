import type { Film } from "./data";
import type { Controls } from "./media";

interface Player {
  destroy(): void;
  pauseVideo(): void;
  playVideo(): void;
  getCurrentTime(): number;
}
interface PlayerAPI {
  Player: new (host: HTMLElement, options: object) => Player;
}
declare global {
  interface Window {
    YT?: PlayerAPI;
    onYouTubeIframeAPIReady?: () => void;
  }
}
let pending: Promise<PlayerAPI> | undefined;
function api() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!pending)
    pending = new Promise<PlayerAPI>((resolve, reject) => {
      const script = document.createElement("script");
      const timer = setTimeout(() => {
        pending = undefined;
        reject(Error("Player unavailable"));
      }, 10000);
      window.onYouTubeIframeAPIReady = () => {
        clearTimeout(timer);
        if (window.YT) resolve(window.YT);
      };
      script.onerror = () => {
        clearTimeout(timer);
        pending = undefined;
        reject(Error("Player unavailable"));
      };
      script.src = "https://www.youtube.com/iframe_api";
      document.head.append(script);
    });
  return pending;
}
export function youtube(
  host: HTMLElement,
  v: Film,
  active: () => boolean,
  time: (n: number) => void,
  end: () => void,
  fail: () => void,
): Controls {
  let player: Player | undefined,
    removed = false;
  const node = document.createElement("div");
  host.append(node);
  const hint = document.createElement("p");
  hint.textContent = "Loading coach film. Choose Next to practise with Dad.";
  host.append(hint);
  const timer = setInterval(() => {
    if (player?.getCurrentTime)
      time(Math.max(0, player.getCurrentTime() - v.start));
  }, 200);
  void api()
    .then((yt) => {
      if (removed) return;
      player = new yt.Player(node, {
        videoId: v.src,
        playerVars: {
          start: v.start,
          end: v.end,
          playsinline: 1,
          origin: location.origin,
        },
        events: {
          onReady: () => {
            hint.remove();
            if (active()) player?.playVideo();
          },
          onStateChange: (ev: { data: number }) => {
            if (ev.data === 0 && active() && !removed) end();
          },
          onError: () => {
            if (!removed) fail();
          },
        },
      });
    })
    .catch(() => {
      if (!removed) fail();
    });
  return {
    pause: () => player?.pauseVideo?.(),
    play: () => player?.playVideo?.(),
    destroy: () => {
      removed = true;
      clearInterval(timer);
      player?.destroy();
    },
  };
}
