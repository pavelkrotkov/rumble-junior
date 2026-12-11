export type MusicStatus = {
  available: boolean;
  ready: boolean;
  confirmable: boolean;
  output: string;
  message: string;
};
declare global {
  interface Window {
    studioMusic?: (
      action: "play" | "pause" | "status" | "confirm",
      url?: string,
    ) => Promise<MusicStatus>;
  }
}
export const noMusic: MusicStatus = {
  available: false,
  ready: false,
  confirmable: false,
  output: "",
  message:
    "Pair with the code on the Mac’s mirrored studio window to use TV music.",
};
export function connectMusic() {
  let state = noMusic;
  const confirm = document.createElement("button");
  confirm.hidden = true;
  document.body.append(confirm);
  async function refresh() {
    if (!window.studioMusic) return;
    const result = await window.studioMusic("status");
    if (!result) return;
    state = result;
    confirm.hidden = !state.confirmable;
    confirm.textContent = "Use " + state.output + " as the basement TV";
  }
  confirm.onclick = async (ev) => {
    if (ev.isTrusted && state.confirmable) {
      await window.studioMusic?.("confirm", state.output);
      await refresh();
    }
  };
  void refresh();
  if (window.studioMusic) setInterval(() => void refresh(), 700);
  return {
    state: () => state,
    command: async (action: "play" | "pause", url: string) => {
      if (window.studioMusic)
        state = (await window.studioMusic(action, url)) || noMusic;
    },
  };
}
