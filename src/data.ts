import exercises from "../curriculum/exercises.json";
import techniques from "../curriculum/techniques.json";
import films from "../curriculum/videos.json";
import catalog from "../curriculum/music.json";
import type { Step } from "./engine";
export interface Lesson {
  id: string;
  title: string;
  objective: string;
  week: number;
  session: number;
  targetAge: number;
  music: string;
  introduces: string[];
  prerequisites: string[];
  review: string[];
  equipment: string[];
  assessment: string;
  coach: string;
  easier: string;
  harder: string;
  segments: Step[];
}
export interface Film {
  prerequisites?: string[];
  id: string;
  kind: string;
  title: string;
  src: string;
  start: number;
  end: number;
  fallback: string;
  exercise: string;
}
export const lessons = Object.values(
  import.meta.glob<Lesson>("../curriculum/lessons/*.json", {
    import: "default",
    eager: true,
  }),
).sort((a, b) => a.id.localeCompare(b.id));
export const exercise = Object.fromEntries(exercises.map((e) => [e.id, e]));
export const skill = Object.fromEntries(techniques.map((s) => [s.id, s]));
export const film: Record<string, Film> = Object.fromEntries(
  films.map((v) => [
    v.id,
    typeof document !== "undefined" && document.body.dataset.studio
      ? {
          ...v,
          src: v.src.replace(/^\//, "./"),
          fallback: v.fallback.replace(/^\//, "./"),
        }
      : v,
  ]),
);
export const music: Record<string, { playlistUrl: string; title: string }> =
  catalog;
