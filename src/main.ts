import "./style.css";
import { tvKeys } from "./tizen";
import { movement } from "./movement";
import { enableDisplay, phone } from "./remote";
import { readHistory, saveResult } from "./progress";
import { Clock, copyStep, type Step } from "./engine";
import { lessons, exercise, skill, film, music, type Lesson } from "./data";
import { playFilm, type Controls } from "./media";
const root = document.querySelector<HTMLElement>("#app")!;
const esc = (v: string) =>
  v.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const fmt = (s: number) => {
  const v = Math.max(0, Math.ceil(s));
  return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0");
};
const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const button = (action: string, label: string, cls = "") =>
  '<button data-action="' +
  action +
  '" class="' +
  cls +
  '">' +
  label +
  "</button>";
let selected = lessons[0],
  view = "library",
  clock: Clock,
  rendered = -1,
  media: Controls | undefined;
let coachFilm = "",
  allowed = new Set<string>(),
  visited = new Set<string>(),
  sound: AudioContext | undefined;
let week = 1,
  roundSec = 60,
  restSec = 30,
  level = "standard",
  voice = false,
  bell = true,
  videos = true,
  lastTen = -1;
const substitutes = new Map<number, string>();
let pairCode = "",
  pairing = false;
const header = () =>
  '<header><span class="brand"><i>≋</i> RUMBLE <b>JUNIOR</b></span>' +
  (pairing
    ? '<span class="studio" id="pair-display">iPhone · /remote · ' +
      (pairCode || "Connecting…") +
      "</span>"
    : button("pair", "Pair iPhone")) +
  "</header>";
const total = (l: Lesson) => l.segments.reduce((n, s) => n + s.seconds, 0);
const label = (s?: Step) =>
  s?.exercise
    ? exercise[s.exercise].name
    : s?.type === "rest"
      ? "Water break"
      : s?.type === "transition"
        ? "Get ready"
        : s?.type === "assessment"
          ? "Coach review"
          : "Finish";
function library() {
  view = "library";
  media?.destroy();
  media = undefined;
  const history = readHistory(localStorage),
    rows = lessons.filter((l) => l.week === week);
  root.innerHTML =
    header() +
    '<section class="shell"><div class="hero"><div><small>12 WEEKS &nbsp; / &nbsp; 24 LESSONS</small><h1>Home studio<span>.</span></h1><p>Choose a session to train together.</p></div><div class="hero-art"><img src="./cards/bag.svg" alt=""></div></div><div class="weekbar" aria-label="Choose week">' +
    Array.from({ length: 12 }, (_, i) =>
      button(
        "week-" + (i + 1),
        "W" + String(i + 1).padStart(2, "0"),
        week === i + 1 ? "active" : "",
      ),
    ).join("") +
    '</div><div class="cards">' +
    rows
      .map((l) => {
        const count = history.filter((r) => r.lesson === l.id).length;
        return (
          "<article><small>WEEK " +
          week +
          " &nbsp; / &nbsp; SESSION " +
          l.session +
          '</small><div class="meta">' +
          fmt(total(l)) +
          " MIN · " +
          (l.week < 5 ? "FOUNDATION" : "SKILL PRACTICE") +
          (count ? " · COMPLETED ×" + count : "") +
          "</div><h2>" +
          esc(l.title) +
          "</h2><p>" +
          esc(l.objective) +
          '</p><p class="muted">' +
          (l.introduces.map((k) => esc(skill[k].title)).join(" · ") ||
            "Review and consolidate") +
          "</p>" +
          button("preview-" + l.id, "Preview lesson") +
          " " +
          button("start-" + l.id, "Start →", "primary") +
          "</article>"
        );
      })
      .join("") +
    "</div>" +
    historyPanel(history) +
    "</section>";
}
function historyPanel(rows: ReturnType<typeof readHistory>) {
  const recent = rows
    .filter((r) => lessons.some((l) => l.id === r.lesson && l.week === week))
    .slice(-6)
    .reverse();
  if (!recent.length) return "";
  return (
    '<details class="history"><summary>Coach journal · week ' +
    week +
    "</summary>" +
    recent
      .map(
        (r) =>
          "<p><b>" +
          esc(r.lesson) +
          "</b> · " +
          esc(new Date(r.when).toLocaleDateString()) +
          " · " +
          r.mastered.map((k) => esc(skill[k]?.title || k)).join(", ") +
          "<br>" +
          esc(r.note || "") +
          (r.favorite ? " · " + esc(exercise[r.favorite]?.name || "") : "") +
          " " +
          esc(r.feeling || "") +
          "</p>",
      )
      .join("") +
    "</details>"
  );
}
function select(id: string) {
  selected = lessons.find((l) => l.id === id)!;
  week = selected.week;
  substitutes.clear();
  coachFilm = "";
  allowed = new Set(readHistory(localStorage).flatMap((r) => r.mastered));
  // During an introduction the parent teaches the selected new skill. Advanced curves require explicit opt-in.
  for (const k of selected.introduces)
    if (
      !["hook", "rearhook", "upper", "rearupper"].includes(k) &&
      skill[k].prerequisites.every((p) => allowed.has(p))
    )
      allowed.add(k);
}
function coachOptions() {
  if (document.body.dataset.studio) return "";
  const clips = Object.values(film).filter(
    (v) =>
      v.kind === "youtube" &&
      v.exercise ===
        selected.segments.find((s) => s.type === "video")?.exercise,
  );
  if (!clips.length) return "";
  return (
    '<label>Instruction film <select id="coachFilm"><option value="">Offline studio diagram</option>' +
    clips
      .map(
        (v) =>
          '<option value="' +
          v.id +
          '" ' +
          (v.id === coachFilm ? "selected" : "") +
          ">" +
          esc(v.title) +
          "</option>",
      )
      .join("") +
    "</select></label><p>Parent preview · " +
    clips
      .map(
        (v) =>
          '<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' +
          v.src +
          "&amp;t=" +
          v.start +
          '">Watch source at ' +
          fmt(v.start) +
          "</a>",
      )
      .join(" · ") +
    "</p>"
  );
}
function options() {
  return (
    '<fieldset><legend>Session controls</legend><label>Work round <select id="round">' +
    [45, 60, 75, 90]
      .map(
        (x) =>
          "<option " +
          (x === roundSec ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("") +
    '</select> sec</label><label>Recovery <select id="rest">' +
    [20, 30, 45, 60]
      .map(
        (x) =>
          "<option " +
          (x === restSec ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("") +
    '</select> sec</label><label>Variation <select id="level">' +
    ["standard", "easier", "harder"]
      .map(
        (x) =>
          "<option " + (x === level ? "selected" : "") + ">" + x + "</option>",
      )
      .join("") +
    "</select></label>" +
    [
      ["voice", "Voice", voice],
      ["bell", "Bell", bell],
      ["videos", "Films", videos],
    ]
      .map(
        ([k, s, v]) =>
          '<label><input type="checkbox" id="' +
          k +
          '" ' +
          (v ? "checked" : "") +
          "> " +
          s +
          "</label>",
      )
      .join("") +
    "</fieldset>"
  );
}
function preview() {
  view = "preview";
  const l = selected;
  const plan = prepare();
  root.innerHTML =
    header() +
    '<section class="shell">' +
    button("library", "← Library") +
    '<small class="eyebrow">' +
    l.id +
    " &nbsp; / &nbsp; " +
    fmt(plan.reduce((n, s) => n + s.seconds, 0)) +
    " PLANNED</small><h1>" +
    esc(l.title) +
    "</h1><p>" +
    esc(l.objective) +
    '</p><div class="preview-grid"><div><h2>Coach’s corner</h2><p>' +
    esc(l.coach) +
    "</p><p><b>Equipment</b> · " +
    esc(l.equipment.join(", ")) +
    "</p><p><b>Easier</b> · " +
    esc(l.easier) +
    "</p><p><b>Extension</b> · " +
    esc(l.harder) +
    "</p><p><b>Look for</b> · " +
    esc(l.assessment) +
    "</p>" +
    options() +
    coachOptions() +
    "<fieldset><legend>Ready to practise today</legend><p>Tick skills you have checked together. Unchecked skills switch to a movement drill.</p>" +
    [...new Set([...l.prerequisites, ...l.introduces])]
      .map(
        (k) =>
          '<label><input type="checkbox" data-skill="' +
          k +
          '" ' +
          (allowed.has(k) ? "checked" : "") +
          "> " +
          esc(skill[k].title) +
          "</label>",
      )
      .join("") +
    '</fieldset><p><a target="_blank" rel="noopener" href="' +
    music[l.music].playlistUrl +
    '">Open TIDAL playlist ↗</a></p>' +
    button("go", "Start lesson →", "primary") +
    "</div><div><h2>Running order</h2><ol>" +
    plan
      .map(
        (s, i) =>
          "<li><b>" +
          esc(label(s)) +
          "</b> · " +
          s.type +
          " · " +
          fmt(s.seconds) +
          (s.substeps?.some((p) => p.exercise)
            ? " · " +
              s.substeps
                .map(
                  (p) =>
                    fmt(p.seconds) +
                    " " +
                    esc(exercise[p.exercise || s.exercise!].name),
                )
                .join(" → ")
            : "") +
          (s.reps ? " · up to " + s.reps + " tries" : "") +
          (s.video
            ? ' · <a href="' +
              (film[s.video].kind === "youtube"
                ? "https://www.youtube.com/watch?v=" +
                  film[s.video].src +
                  "&amp;t=" +
                  film[s.video].start
                : film[s.video].src) +
              '" target="_blank">Preview film</a>'
            : "") +
          (s.exercise
            ? "<br><small>" +
              esc(exercise[s.exercise].instructions) +
              "</small>"
            : "") +
          (s.exercise && s.type !== "video"
            ? " " +
              button(
                "sub-" + i,
                substitutes.has(i) ? "Restore" : "Use easy march",
              )
            : "") +
          "</li>",
      )
      .join("") +
    "</ol></div></div></section>";
}
function readOpts() {
  if (view !== "preview") return;
  coachFilm = $<HTMLSelectElement>("coachFilm")?.value || "";
  roundSec = Number($<HTMLSelectElement>("round").value);
  restSec = Number($<HTMLSelectElement>("rest").value);
  level = $<HTMLSelectElement>("level").value;
  voice = $<HTMLInputElement>("voice").checked;
  bell = $<HTMLInputElement>("bell").checked;
  videos = $<HTMLInputElement>("videos").checked;
  allowed = new Set(
    [...root.querySelectorAll<HTMLInputElement>("[data-skill]:checked")].map(
      (el) => el.dataset.skill!,
    ),
  );
}
function ready(k: string): boolean {
  return allowed.has(k) && skill[k].prerequisites.every(ready);
}
function prepare(): Step[] {
  return selected.segments.map((raw, i) => {
    const s = copyStep(raw);
    if (s.type === "bag" || s.type === "floor") {
      s.seconds = roundSec;
      s.substeps?.forEach((p) => (p.seconds *= roundSec / raw.seconds));
    }
    if (s.type === "rest" || s.type === "transition") s.seconds = restSec;
    if (s.type === "video" && coachFilm) {
      s.video = coachFilm;
      s.seconds = film[coachFilm].end - film[coachFilm].start;
    }
    const original = s.exercise;
    const filmReady =
      !s.video || (film[s.video].prerequisites ?? []).every(ready);
    if (s.exercise) {
      if (substitutes.has(i)) s.exercise = substitutes.get(i);
      else if (!exercise[s.exercise].prerequisites.every(ready) || !filmReady)
        s.exercise =
          ["bag", "practice", "video"].includes(s.type) && ready("jab")
            ? "one"
            : "rails";
      if (original !== s.exercise || !filmReady) {
        delete s.substeps;
        delete s.video;
        if (s.type === "video") s.type = "practice";
      }
    }
    for (const part of s.substeps ?? []) {
      if (
        part.exercise &&
        !exercise[part.exercise].prerequisites.every(ready)
      ) {
        part.exercise = ready("jab") ? "one" : "rails";
        part.cue = exercise[part.exercise].instructions;
      }
    }
    if (s.type === "video" && !videos) {
      s.type = "practice";
      delete s.video;
    }
    return s;
  });
}
function begin() {
  readOpts();
  view = "workout";
  visited = new Set();
  lastTen = -1;
  media?.destroy();
  media = undefined;
  clock = new Clock(prepare());
  rendered = -1;
  if (bell) {
    try {
      sound ??= new AudioContext();
      void sound.resume();
    } catch {
      /* Visual countdown remains available. */
    }
  }
  clock.start();
  draw();
}
function speak(s: string) {
  if (voice && "speechSynthesis" in window) {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(s));
  }
}
function ping(frequency = 640) {
  if (!bell || !sound) return;
  const o = sound.createOscillator(),
    g = sound.createGain();
  o.frequency.value = frequency;
  g.gain.setValueAtTime(0.06, sound.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + 0.16);
  o.connect(g);
  g.connect(sound.destination);
  o.start();
  o.stop(sound.currentTime + 0.18);
}
function upcomingMove() {
  const next = clock.steps
    .slice(clock.index + 1)
    .find((s) => s.exercise || s.type === "assessment");
  return next ? next.type.toUpperCase() + " · " + label(next) : "Review";
}
function stationCue(id: string | undefined) {
  if (id === "home") return "Beside the bag · feet only";
  if (id === "mirror") return "Beside the bag · hands home";
  return "";
}
let renderedExercise: string | undefined;
function draw() {
  media?.destroy();
  media = undefined;
  if (clock.done || clock.current.type === "assessment") {
    clock.pause();
    summary();
    return;
  }
  renderedExercise = clock.activeExercise;
  const s = clock.current,
    e = renderedExercise ? exercise[renderedExercise] : undefined;
  if (e) for (const k of e.prerequisites) visited.add(k);
  if (s.video)
    for (const k of film[s.video].prerequisites ?? []) visited.add(k);
  const work = clock.steps.filter(
      (s) => s.type === "floor" || s.type === "bag",
    ),
    idx = work.indexOf(s);
  rendered = clock.index;
  const group =
    s.type === "bag" ? "bag" : s.type === "floor" ? "floor" : s.type;
  const nums = e?.numbers?.join(" · ");
  const names = e?.numbers
    ?.map(
      (n) =>
        [
          "",
          "Jab",
          "Cross",
          "Lead hook",
          "Rear hook",
          "Lead uppercut",
          "Rear uppercut",
        ][n],
    )
    .join(" · ");
  root.innerHTML =
    '<section class="stage ' +
    group +
    '">' +
    header() +
    '<div class="ribbon"><strong>' +
    (s.type === "bag" && stationCue(e?.id)
      ? "BESIDE THE BAG"
      : s.type.toUpperCase()) +
    "</strong><span>" +
    (idx < 0 ? selected.id : "ROUND " + (idx + 1) + " / " + work.length) +
    "</span><span>" +
    esc(selected.title) +
    '</span></div><div class="arena"><div><small id="stage-mode">' +
    esc(
      s.type === "video"
        ? "WATCH THE FILM"
        : stationCue(e?.id) ||
            (s.exercise && e?.category === "bag"
              ? nums && /[3456]/.test(nums)
                ? "AIR PRACTICE"
                : "BAG OR AIR"
              : "MOVE TOGETHER"),
    ) +
    "</small><h1>" +
    esc(
      nums ||
        (e?.id === "home"
          ? "Step and freeze"
          : e?.id === "mirror"
            ? "Hands to cheeks"
            : e?.name) ||
        label(s),
    ) +
    "</h1>" +
    (nums ? "<h2>" + esc(names || label(s)) + "</h2>" : "") +
    '<p id="cue"></p></div><div class="visual" id="visual">' +
    (s.type === "video"
      ? ""
      : e
        ? movement(e.id, clock.offset)
        : '<img src="' + "./cards/recovery.svg" + '" alt="">') +
    '</div><div class="dial"><small>REMAINING</small><strong id="time"></strong></div></div><div class="track"><div id="progress"></div></div><div class="next"><span>UP NEXT</span> ' +
    esc(upcomingMove()) +
    ' <small id="total"></small></div><nav>' +
    button("prev", "← Back") +
    button("pause", "Pause", "primary") +
    button("next", s.reps ? "Tries complete →" : "Next →") +
    button("extend", "+15 sec") +
    button("easy", "Easy march") +
    button("replay", "Replay step") +
    button("restart", "Restart lesson") +
    button("full", "Full screen") +
    button("exit", "Exit") +
    "</nav></section>";
  if (s.video) {
    const index = clock.index;
    media = playFilm(
      $("visual"),
      film[s.video],
      () => clock.running,
      (n) => clock.mediaTime(n),
      () => {
        if (view === "workout" && clock.index === index) {
          clock.next();
          draw();
        }
      },
    );
  }
  if (clock.running) {
    ping();
    speak(s.type === "rest" ? "Rest" : names || e?.name || label(s));
  }
  update();
}
function update() {
  if (view !== "workout") return;
  clock.tick();
  if (
    clock.done ||
    clock.index !== rendered ||
    clock.activeExercise !== renderedExercise
  ) {
    draw();
    return;
  }
  const s = clock.current,
    e = clock.activeExercise ? exercise[clock.activeExercise] : undefined,
    remaining = s.seconds - clock.offset;
  if (s.type !== "video" && e)
    $("visual").innerHTML = movement(e.id, clock.offset);
  $("time").textContent = fmt(remaining);
  $("total").textContent =
    fmt(clock.elapsed) + " elapsed · " + fmt(clock.remaining) + " left";
  $("progress").style.width = (clock.elapsed / clock.total) * 100 + "%";
  const cue =
    level === "easier" ? e?.easier : level === "harder" ? e?.harder : null;
  if (clock.substep?.turn) $("stage-mode").textContent = clock.substep.turn;
  $("cue").textContent =
    s.type === "video"
      ? s.video && film[s.video].kind === "youtube"
        ? "Watch the coach’s movement."
        : "Watch first. Copy when the film says Your turn."
      : (s.reps ? "Up to " + s.reps + " relaxed tries. " : "") +
        (clock.substep?.turn
          ? clock.cue
          : cue || clock.cue || e?.instructions || s.cue || "");
  root.querySelector('[data-action="pause"]')!.textContent = clock.running
    ? "Pause"
    : "Resume";
  if (Math.ceil(remaining) === 10 && clock.index !== lastTen && clock.running) {
    lastTen = clock.index;
    ping(440);
    speak("Ten seconds");
  }
}
function toggle() {
  if (clock.running) {
    clock.pause();
    media?.pause();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  } else {
    clock.start();
    media?.play();
  }
  update();
}
function summary() {
  view = "summary";
  media?.destroy();
  media = undefined;
  root.innerHTML =
    header() +
    '<section class="shell finish"><small>SESSION REVIEW &nbsp; / &nbsp; ' +
    selected.id +
    "</small><h1>Gloves down<span>.</span></h1><h2>" +
    esc(selected.title) +
    "</h2><p>" +
    esc(selected.assessment) +
    "</p><fieldset><legend>Showed good control today</legend>" +
    [...visited]
      .map(
        (k) =>
          '<label><input type="checkbox" value="' +
          k +
          '" name="mastered"> ' +
          esc(skill[k].title) +
          "</label>",
      )
      .join("") +
    '</fieldset><label>Coach note<textarea id="note" rows="2"></textarea></label><label>Favourite activity<select id="favorite"><option value="">Choose if you like</option>' +
    [
      ...new Set(
        clock.steps.map((s) => s.exercise).filter((s): s is string => !!s),
      ),
    ]
      .map(
        (k) =>
          '<option value="' + k + '">' + esc(exercise[k].name) + "</option>",
      )
      .join("") +
    '</select></label><label>How did it feel?<select id="feeling"><option></option><option>Play again</option><option>Just right</option><option>Try it easier</option></select></label>' +
    button("save", "Mark complete", "primary") +
    " " +
    button("retry", "Repeat lesson") +
    '<p id="status" role="status"></p></section>';
}
root.addEventListener("change", () => {
  if (view === "preview") {
    readOpts();
    preview();
  }
});
root.addEventListener("click", (evt) => {
  const a = (evt.target as Element).closest("button")?.dataset.action;
  if (!a) return;
  if (a === "pair") {
    pairDisplay();
    return;
  }
  if (a.startsWith("week-")) {
    week = Number(a.slice(5));
    library();
  } else if (a.startsWith("preview-")) {
    select(a.slice(8));
    preview();
  } else if (a.startsWith("start-")) {
    select(a.slice(6));
    if (
      selected.prerequisites.some((k) => !ready(k)) ||
      selected.introduces.some((k) => !ready(k))
    )
      preview();
    else begin();
  } else if (a.startsWith("sub-")) {
    readOpts();
    const i = Number(a.slice(4));
    if (substitutes.has(i)) substitutes.delete(i);
    else substitutes.set(i, "march");
    preview();
  } else if (a === "library" || a === "exit") {
    if (view === "workout") clock.pause();
    library();
  } else if (a === "go" || a === "retry") begin();
  else if (a === "pause") toggle();
  else if (a === "prev") {
    clock.previous();
    draw();
  } else if (a === "next") {
    clock.next();
    draw();
  } else if (a === "extend") {
    clock.extend();
    update();
  } else if (a === "easy") {
    clock.current.exercise = "march";
    clock.current.type = "floor";
    delete clock.current.video;
    delete clock.current.substeps;
    clock.restartStep();
    draw();
  } else if (a === "replay") {
    clock.restartStep();
    draw();
  } else if (a === "restart") {
    begin();
  } else if (a === "full") {
    void document.documentElement.requestFullscreen?.().catch(() => {});
  } else if (a === "save") {
    try {
      saveResult(localStorage, {
        lesson: selected.id,
        when: new Date().toISOString(),
        introduced: [...visited].filter((k) => selected.introduces.includes(k)),
        mastered: [
          ...root.querySelectorAll<HTMLInputElement>(
            'input[name="mastered"]:checked',
          ),
        ].map((x) => x.value),
        note: $<HTMLTextAreaElement>("note").value,
        favorite: $<HTMLSelectElement>("favorite").value,
        feeling: $<HTMLSelectElement>("feeling").value,
      });
      const next = lessons[lessons.indexOf(selected) + 1];
      root.innerHTML =
        header() +
        '<section class="shell finish"><small>SESSION SAVED</small><h1>Nice work<span>.</span></h1><p>Keep practising ' +
        esc(selected.title) +
        " whenever you like.</p>" +
        button("retry", "Repeat lesson") +
        " " +
        (next
          ? button(
              "preview-" + next.id,
              "Preview next · " + esc(next.title),
              "primary",
            )
          : "") +
        " " +
        button("library", "Library") +
        "</section>";
    } catch {
      $("status").textContent =
        "Browser storage unavailable. Your session could not be saved.";
    }
  }
});
document.addEventListener("keydown", (ev) => {
  if (view !== "workout" || ev.repeat || ev.altKey || ev.metaKey || ev.ctrlKey)
    return;
  if (ev.code === "Space" && (ev.target as Element).tagName !== "BUTTON") {
    ev.preventDefault();
    toggle();
  }
  if (ev.key === "ArrowRight") {
    ev.preventDefault();
    clock.next();
    draw();
  }
  if (ev.key === "ArrowLeft") {
    ev.preventDefault();
    clock.previous();
    draw();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && view === "workout" && clock.running) {
    clock.pause();
    media?.pause();
    update();
  }
});
function pairDisplay() {
  if (pairing) return;
  pairing = true;
  if (view === "library") library();
  else {
    const button = root.querySelector('[data-action="pair"]');
    if (button) {
      const tag = document.createElement("span");
      tag.id = "pair-display";
      tag.className = "studio";
      button.replaceWith(tag);
    }
  }
  enableDisplay(
    root,
    () => ({
      context: [
        view,
        selected.id,
        week,
        view === "workout" ? clock.index : "",
        root.querySelector(".finish>small")?.textContent || "",
      ].join("/"),
      title:
        view === "workout"
          ? selected.title +
            " · " +
            (root.querySelector(".arena h1")?.textContent || "")
          : root.querySelector("h1")?.textContent || "Studio",
      station:
        view === "workout"
          ? root.querySelector(".ribbon strong")?.textContent || ""
          : "",
      next: view === "workout" ? "Next · " + upcomingMove() : "",
      coaching:
        view === "preview"
          ? selected.objective + " Look for: " + selected.assessment
          : view === "summary" && root.querySelector("#note")
            ? selected.assessment
            : "",
      playlist: music[selected.music].playlistUrl,
    }),
    (code) => {
      pairCode = code;
      const tag = document.getElementById("pair-display");
      if (tag)
        tag.textContent = code
          ? "iPhone · " +
            (document.body.dataset.studio || location.host) +
            "/remote · " +
            code
          : "Connecting…";
    },
  );
}
if (location.pathname.replace(/\/$/, "") === "/remote") phone(root);
else {
  if (document.body.dataset.studio)
    tvKeys(
      () => view,
      () => {
        if (view === "workout") clock.pause();
        library();
      },
      toggle,
    );
  setInterval(update, 100);
  library();
  if (
    document.body.dataset.studio ||
    location.pathname.replace(/\/$/, "") === "/tv"
  )
    pairDisplay();
}
