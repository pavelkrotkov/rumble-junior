import Ajv from "ajv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const checkShape = new Ajv({ allErrors: true }).compile(
  read("curriculum/lesson.schema.json"),
);
export function catalog() {
  return {
    lessons: fs
      .readdirSync(path.join(root, "curriculum/lessons"))
      .filter((f) => f.endsWith(".json"))
      .sort()
      .map((f) => read("curriculum/lessons/" + f)),
    skills: read("curriculum/techniques.json"),
    exercises: read("curriculum/exercises.json"),
    videos: read("curriculum/videos.json"),
    sources: read("research/sources.json"),
    music: read("curriculum/music.json"),
  };
}
export function validate(c) {
  const issues = [],
    seen = new Set(),
    note = (ok, msg) => {
      if (!ok) issues.push(msg);
    };
  function index(rows, name) {
    const map = new Map(rows.map((r) => [r.id, r]));
    note(
      rows.every((r) => typeof r.id === "string" && r.id.length) &&
        rows.length === map.size,
      name + " duplicate or empty ID",
    );
    return map;
  }
  const skills = index(c.skills, "skills"),
    ex = index(c.exercises, "exercises"),
    films = index(c.videos, "videos"),
    sources = index(c.sources, "sources");
  index(c.lessons, "lessons");
  const asset = (p) =>
    typeof p === "string" &&
    /^\/[a-zA-Z0-9_./-]+$/.test(p) &&
    !p.includes("..") &&
    fs.existsSync(path.join(root, "public", p));
  function visit(k, stack = []) {
    if (stack.includes(k) || !skills.has(k)) {
      issues.push("invalid skill dependency " + [...stack, k]);
      return;
    }
    for (const p of skills.get(k).prerequisites) visit(p, [...stack, k]);
  }
  for (const k of skills.keys()) visit(k);
  for (const v of films.values()) {
    note(
      v.kind === "local"
        ? asset(v.src)
        : v.kind === "youtube" && /^[\w-]{11}$/.test(v.src),
      v.id + " media",
    );
    note(
      v.end > v.start && v.start >= 0 && asset(v.fallback),
      v.id + " clip or fallback",
    );
  }
  const punches = [
    "",
    "jab",
    "cross",
    "hook",
    "rearhook",
    "upper",
    "rearupper",
  ];
  function includesSkill(known, k, stack = []) {
    return (
      known.has(k) ||
      [...known].some(
        (p) =>
          !stack.includes(p) &&
          includesSkill(new Set(skills.get(p)?.prerequisites ?? []), k, [
            ...stack,
            p,
          ]),
      )
    );
  }
  for (const e of ex.values()) {
    note(
      [
        "name",
        "instructions",
        "objective",
        "parentCue",
        "commonMistake",
        "easier",
        "harder",
        "age",
        "limit",
      ].every((k) => typeof e[k] === "string" && e[k].length),
      e.id + " teaching fields",
    );
    note(
      e.sources?.length &&
        e.sources.every((k) => sources.has(k)) &&
        asset(e.illustration),
      e.id + " sources/art",
    );
    note(
      e.prerequisites.every((k) => skills.has(k)),
      e.id + " unknown prerequisite",
    );
    for (const n of e.numbers ?? [])
      note(
        Number.isInteger(n) &&
          n >= 1 &&
          n <= 6 &&
          includesSkill(new Set(e.prerequisites), punches[n]),
        e.id + " unsupported/unintroduced punch " + n,
      );
    note(
      !/maximum power|to exhaustion|weighted punch|strike (the |your )?(head|partner)|sparring round/i.test(
        e.instructions,
      ),
      e.id + " unsafe prescription",
    );
  }
  for (const [i, l] of c.lessons.entries()) {
    if (!checkShape(l)) {
      issues.push(
        (l.id || "unknown") + " schema: " + JSON.stringify(checkShape.errors),
      );
      continue;
    }
    const id = l.id,
      required = new Set(l.prerequisites);
    note(
      l.version === 1 &&
        l.targetAge === 7 &&
        l.week === Math.floor(i / 2) + 1 &&
        l.session === (i % 2) + 1 &&
        id === "W" + String(l.week).padStart(2, "0") + "-S0" + l.session,
      id + " chronology",
    );
    note(
      l.prerequisites.every((k) => seen.has(k)),
      id + " unintroduced prerequisite",
    );
    for (const k of l.introduces) {
      note(
        skills.has(k) &&
          !seen.has(k) &&
          skills.get(k)?.prerequisites.every((p) => required.has(p)),
        id + " introduction " + k,
      );
      required.add(k);
      seen.add(k);
    }
    note(
      l.review.every((k) => required.has(k)) &&
        ["assessment", "coach", "objective", "easier", "harder", "title"].every(
          (k) => l[k]?.length,
        ) &&
        l.equipment?.length,
      id + " planning fields",
    );
    note(
      c.music[l.music]?.playlistUrl?.startsWith("https://tidal.com/"),
      id + " soundtrack",
    );
    let seconds = 0;
    for (const s of l.segments) {
      note(
        [
          "warmup",
          "video",
          "practice",
          "bag",
          "floor",
          "rest",
          "transition",
          "game",
          "cooldown",
          "assessment",
        ].includes(s.type),
        id + " type",
      );
      note(
        Number.isInteger(s.seconds) &&
          (s.type === "assessment"
            ? s.seconds === 0
            : s.seconds > 0 && s.seconds <= 180),
        id + " interval",
      );
      note(
        !["bag", "floor"].includes(s.type) || s.seconds <= 90,
        id + " round cap",
      );
      if (s.reps !== undefined)
        note(
          Number.isInteger(s.reps) && s.reps >= 1 && s.reps <= 8,
          id + " reps",
        );
      if (
        s.exercise ||
        [
          "warmup",
          "video",
          "practice",
          "bag",
          "floor",
          "game",
          "cooldown",
        ].includes(s.type)
      ) {
        const e = ex.get(s.exercise);
        note(
          e && e.prerequisites.every((k) => required.has(k)),
          id + " exercise/prerequisite " + s.exercise,
        );
      }
      if (s.substeps)
        note(
          s.substeps.every(
            (p) =>
              p.seconds > 0 &&
              p.cue &&
              (!p.exercise ||
                ex
                  .get(p.exercise)
                  ?.prerequisites.every((k) => required.has(k))),
          ) && s.substeps.reduce((n, p) => n + p.seconds, 0) === s.seconds,
          id + " substeps",
        );
      if (s.type === "video")
        note(
          (films.get(s.video)?.prerequisites || []).every((k) =>
            required.has(k),
          ),
          id + " film prerequisite",
        );
      if (s.type === "video")
        note(
          films.has(s.video) && films.get(s.video).exercise === s.exercise,
          id + " missing/mismatched video",
        );
      seconds += s.seconds;
    }
    note(seconds >= 1200 && seconds <= 1500, id + " session duration");
    note(
      l.segments[0]?.type === "warmup" &&
        l.segments.at(-1)?.type === "assessment" &&
        ["video", "practice", "bag", "floor", "game", "cooldown"].every((t) =>
          l.segments.some((s) => s.type === t),
        ),
      id + " incomplete sequence",
    );
  }
  return issues;
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const c = catalog(),
    errors = validate(c);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      c.lessons.length +
        " lessons, " +
        c.exercises.length +
        " exercises, " +
        c.skills.length +
        " skills, " +
        c.videos.length +
        " media records validated.",
    );
}
