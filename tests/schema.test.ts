import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, validate } from "../scripts/validate.mjs";
test("all 24 sessions pass the curriculum review rules", () => {
  const c = catalog();
  assert.equal(c.lessons.length, 24);
  assert.deepEqual(validate(c), []);
});
for (const [name, damage] of Object.entries({
  "future prerequisite": (c) => c.lessons[0].prerequisites.push("upper"),
  "unknown exercise": (c) => (c.lessons[0].segments[0].exercise = "absent"),
  "missing video": (c) => (c.lessons[0].segments[2].video = "absent"),
  "invalid duration": (c) => (c.lessons[0].segments[0].seconds = -1),
  "punch number": (c) => (c.exercises[0].numbers = [9]),
  "broken asset": (c) => (c.videos[0].src = "/missing.mp4"),
  "unsafe instruction": (c) =>
    (c.exercises[0].instructions = "Train to exhaustion."),
  "skill cycle": (c) => (c.skills[0].prerequisites = ["base"]),
}))
  test("rejects " + name, () => {
    const c = catalog();
    damage(c);
    assert.ok(validate(c).length > 0);
  });
