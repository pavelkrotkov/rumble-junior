import { connectMusic, type MusicStatus } from "./tvMusic";
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Item = {
  key: string;
  title: string;
  kind: string;
  value?: string;
  choices?: { value: string; title: string }[];
};
type Snapshot = {
  type: "state";
  context: string;
  heading: string;
  station: string;
  next: string;
  time: string;
  cue: string;
  items: Item[];
  playlist: string;
  music: MusicStatus;
};
const studioHost = document.body.dataset.studio;
const socketURL = studioHost
  ? "ws://" + studioHost + "/studio-pair"
  : location.origin.replace(/^http/, "ws") + "/studio-pair";
function fieldKey(field: Field) {
  return field.dataset.skill
    ? "skill-" + field.dataset.skill
    : field.getAttribute("name") === "mastered"
      ? "mastered-" + field.value
      : field.id;
}
export function enableDisplay(
  root: HTMLElement,
  info: () => {
    context: string;
    title: string;
    playlist: string;
    station: string;
    next: string;
    coaching: string;
  },
  onCode: (code: string) => void,
) {
  let socket: WebSocket,
    previous = "",
    stopped = false;
  const music = connectMusic();
  const items = () => {
    const controls = new Map<string, { element: HTMLElement; item: Item }>();
    for (const element of root.querySelectorAll<HTMLElement>(
      "button[data-action],select,input,textarea",
    )) {
      let item: Item;
      if (element instanceof HTMLButtonElement) {
        const action = element.dataset.action!;
        if (["full", "pair"].includes(action)) continue;
        const context =
          element.closest("article")?.querySelector("h2")?.textContent ||
          element.closest("li")?.querySelector("b")?.textContent;
        item = {
          key: action,
          kind: "button",
          title: (context ? context + " · " : "") + element.textContent,
        };
      } else {
        const f = element as Field,
          key = fieldKey(f);
        if (!key) continue;
        const label = f.closest("label")?.cloneNode(true) as
          HTMLElement | undefined;
        label
          ?.querySelectorAll("select,textarea,input")
          .forEach((n) => n.remove());
        item = {
          key,
          kind:
            f instanceof HTMLSelectElement
              ? "select"
              : f instanceof HTMLInputElement
                ? "check"
                : "text",
          title: label?.textContent?.trim() || key,
          value: f instanceof HTMLInputElement ? String(f.checked) : f.value,
        };
        if (f instanceof HTMLSelectElement)
          item.choices = Array.from(f.options, (o) => ({
            value: o.value,
            title: o.text,
          }));
      }
      controls.set(item.key, { element, item });
    }
    return controls;
  };
  function publish() {
    if (socket.readyState !== WebSocket.OPEN) return;
    const i = info(),
      state: Snapshot = {
        type: "state",
        context: i.context,
        heading: i.title,
        station: i.station,
        next: i.next,
        time: root.querySelector("#time")?.textContent || "",
        cue: root.querySelector("#cue")?.textContent || i.coaching,
        playlist: i.playlist,
        music: music.state(),
        items: [...items().values()].map((v) => v.item),
      };
    const payload = JSON.stringify(state);
    if (payload !== previous) {
      socket.send(payload);
      previous = payload;
    }
  }
  function connect() {
    socket = new WebSocket(socketURL);
    previous = "";
    socket.onopen = () => socket.send(JSON.stringify({ type: "display" }));
    socket.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.type === "pair") {
        onCode(m.code);
        publish();
        return;
      }
      if (m.type !== "control" || m.context !== info().context) return;
      if (m.key === "music-play" || m.key === "music-pause") {
        void music
          .command(m.key === "music-play" ? "play" : "pause", info().playlist)
          .then(publish);
        return;
      }
      const control = items().get(m.key);
      if (!control) return;
      const f = control.element;
      if (f instanceof HTMLButtonElement) {
        if (m.title === control.item.title) f.click();
      } else if (f instanceof HTMLInputElement) {
        f.checked = m.value === "true";
        f.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (
        f instanceof HTMLSelectElement ||
        f instanceof HTMLTextAreaElement
      ) {
        f.value = String(m.value).slice(0, 2000);
        f.dispatchEvent(new Event("change", { bubbles: true }));
      }
      publish();
    };
    socket.onclose = () => {
      if (!stopped) {
        onCode("");
        setTimeout(() => {
          if (!stopped) connect();
        }, 1500);
      }
    };
  }
  connect();
  const observer = new MutationObserver(publish);
  observer.observe(root, { childList: true });
  const timer = setInterval(publish, 450);
  return () => {
    stopped = true;
    observer.disconnect();
    clearInterval(timer);
    socket.close();
  };
}
export function phone(root: HTMLElement) {
  root.innerHTML =
    '<section class="shell handset"><small>RUMBLE JUNIOR</small><h1>Studio remote</h1><form id="pair-form"><label>Code on TV <input maxlength="8" required autocomplete="off" autocapitalize="characters" id="pair-code"></label><button>Pair</button></form><p id="connection" role="status"></p><div id="remote-panel" hidden><small id="remote-station"></small><h2 id="remote-heading"></h2><strong id="remote-time"></strong><p id="remote-cue"></p><p id="remote-next"></p><fieldset><legend>TIDAL · TV speakers</legend><button id="music-play">Play music</button><button id="music-pause">Pause music</button><small id="music-status" role="status"></small></fieldset><div id="remote-controls"></div></div></section>';
  const get = (id: string) => document.getElementById(id)!;
  const field = get("pair-code") as HTMLInputElement;
  field.value = (
    location.hash.slice(1) ||
    sessionStorage.getItem("studioCode") ||
    ""
  ).toUpperCase();
  let ws: WebSocket | undefined,
    version = "",
    context = "",
    attempt = 0;
  const post = (key: string, title: string, value?: string) => {
    if (ws?.readyState === WebSocket.OPEN)
      ws.send(JSON.stringify({ type: "control", context, key, title, value }));
  };
  for (const key of ["music-play", "music-pause"])
    get(key).onclick = () => post(key, key);
  function render(s: Snapshot) {
    get("remote-panel").hidden = false;
    get("remote-heading").textContent = s.heading;
    get("remote-station").textContent = s.station;
    get("remote-next").textContent = s.next;
    get("remote-time").textContent = s.time;
    get("remote-cue").textContent = s.cue;
    (get("music-play") as HTMLButtonElement).disabled = !s.music?.ready;
    (get("music-pause") as HTMLButtonElement).disabled = !s.music?.available;
    get("music-status").textContent =
      s.music?.message || "Music player unavailable";
    const sig = JSON.stringify([s.context, s.items]);
    if (sig === version) return;
    version = sig;
    context = s.context;
    const box = get("remote-controls");
    box.replaceChildren();
    const more = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "More controls";
    more.append(summary);
    for (const item of s.items) {
      if (item.kind === "button") {
        const b = document.createElement("button");
        b.textContent = item.title;
        b.dataset.remote = item.key;
        b.onclick = () => post(item.key, item.title);
        if (item.key === "pause") b.className = "primary";
        if (["exit", "restart"].includes(item.key)) more.append(b);
        else box.append(b);
        continue;
      }
      const label = document.createElement("label");
      label.textContent = item.title + " ";
      const f =
        item.kind === "select"
          ? document.createElement("select")
          : item.kind === "text"
            ? document.createElement("textarea")
            : document.createElement("input");
      if (f instanceof HTMLInputElement) {
        f.type = "checkbox";
        f.checked = item.value === "true";
      } else {
        if (f instanceof HTMLSelectElement)
          for (const c of item.choices || [])
            f.add(new Option(c.title, c.value));
        f.value = item.value || "";
      }
      f.dataset.remote = item.key;
      f.onchange = () =>
        post(
          item.key,
          item.title,
          f instanceof HTMLInputElement ? String(f.checked) : f.value,
        );
      label.append(f);
      box.append(label);
    }
    if (more.childElementCount > 1) box.append(more);
  }
  function join() {
    const code = field.value.trim().toUpperCase();
    if (!/^[A-F0-9]{8}$/.test(code)) {
      get("connection").textContent =
        "Enter the eight characters shown on the TV.";
      return;
    }
    const id = ++attempt;
    ws?.close();
    ws = new WebSocket(socketURL);
    const active = ws;
    let retry = true;
    version = "";
    get("connection").textContent = "Connecting…";
    get("remote-panel").hidden = true;
    ws.onopen = () => active.send(JSON.stringify({ type: "join", code }));
    ws.onmessage = (e) => {
      if (id !== attempt) return;
      const m = JSON.parse(e.data);
      if (m.type === "joined") {
        sessionStorage.setItem("studioCode", code);
        get("connection").textContent = "TV connected";
        get("pair-form").hidden = true;
      }
      if (m.type === "state") render(m);
      if (m.type === "unavailable") {
        retry = false;
        get("pair-form").hidden = false;
        get("connection").textContent =
          "Read the current code from the TV and pair again.";
        get("remote-panel").hidden = true;
        active.close();
      }
    };
    ws.onclose = (e) => {
      if (id !== attempt || !retry) return;
      get("remote-panel").hidden = true;
      get("connection").textContent = "TV disconnected";
      get("pair-form").hidden = false;
      if (e.reason !== "replaced")
        setTimeout(() => {
          if (id === attempt) join();
        }, 1800);
    };
  }
  get("pair-form").onsubmit = (e) => {
    e.preventDefault();
    join();
  };
  if (field.value) join();
}
