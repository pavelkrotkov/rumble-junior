export interface Result {
  lesson: string;
  when: string;
  introduced: string[];
  mastered: string[];
  note: string;
  favorite: string;
  feeling: string;
}
export function readHistory(store: Pick<Storage, "getItem">): Result[] {
  try {
    const rows: unknown = JSON.parse(store.getItem("rj.history.v1") || "[]");
    return Array.isArray(rows)
      ? rows.filter(
          (r) =>
            r &&
            typeof r.lesson === "string" &&
            Array.isArray(r.mastered) &&
            Array.isArray(r.introduced),
        )
      : [];
  } catch {
    return [];
  }
}
export function saveResult(
  store: Pick<Storage, "getItem" | "setItem">,
  result: Result,
) {
  store.setItem(
    "rj.history.v1",
    JSON.stringify([...readHistory(store), result]),
  );
}
