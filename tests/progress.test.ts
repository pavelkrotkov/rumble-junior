import { test } from "node:test";
import assert from "node:assert/strict";
import { readHistory, saveResult } from "../src/progress.ts";
test("corrupt storage recovers, repeated sessions retain separate observations", () => {
  let value = "incomplete";
  const store = {
    getItem: () => value,
    setItem: (_k: string, v: string) => {
      value = v;
    },
  };
  assert.deepEqual(readHistory(store), []);
  const row = {
    lesson: "W01-S01",
    when: "2026-12-11",
    introduced: ["base"],
    mastered: ["base"],
    note: "Steady",
    favorite: "march",
    feeling: "Just right",
  };
  saveResult(store, row);
  saveResult(store, { ...row, note: "Led the game" });
  assert.deepEqual(
    readHistory(store).map((r) => r.note),
    ["Steady", "Led the game"],
  );
});
