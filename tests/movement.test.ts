import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { movement, motionIds } from "../src/movement.ts";
test("every exercise has a finite changing animation and every lesson YouTube link is listed once", () => {
  const read = (file: string) =>
    readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const exercises = JSON.parse(read("curriculum/exercises.json")) as {
    id: string;
  }[];
  assert.deepEqual(motionIds.toSorted(), exercises.map((e) => e.id).sort());
  for (const e of exercises) {
    const frames = Array.from({ length: 40 }, (_, i) => movement(e.id, i / 5));
    assert.ok(
      frames.every((s) => s.includes("<svg") && !s.includes("NaN")),
      e.id,
    );
    assert.ok(new Set(frames).size > 2, e.id);
  }
  const films = JSON.parse(read("curriculum/videos.json")) as {
    kind: string;
    src: string;
  }[];
  const links = Array.from(
    new Set(
      films
        .filter((f) => f.kind === "youtube")
        .map((f) => "https://www.youtube.com/watch?v=" + f.src),
    ),
  );
  assert.deepEqual(
    read("research/lesson-youtube-links.txt").trim().split("\n"),
    links,
  );
});
