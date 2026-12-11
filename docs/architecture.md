# Architecture decision, 11 December 2026

Vite builds a static TypeScript application. The workout clock owns navigation; a renderer draws its current step. Lesson JSON is bundled at build time. No app server, account or streaming credentials are involved. Local storage belongs to one browser origin. The HTTPS video provider runs only when selected.

| Project | Implementation evidence | License / last push | Fit and integration cost (engineering estimate) |
|---|---|---|---|
| [reveal.js](https://github.com/hakimel/reveal.js) | Separate media plugin, per-slide auto timing, examples and tests | MIT, Sep 2026 | Mature rendering, but reconciling a second navigation clock with rest overrides and held video time adds roughly 1–2 days. Use native fullscreen and CSS. |
| [Workout Coach](https://github.com/ashwinr93/workout) | Browser JS separates plans, speech and library; bundled figures and tests | MIT, Dec 2026 | Closest interface reference. Replacing plan and progress assumptions would take roughly 2–4 days. |
| [Crosswatch](https://github.com/Crosswatch/crosswatch-app) | Flutter targets, workout schema and example, tests | MIT, Jan 2026 | Nested work/recovery model is useful. Porting Dart and replacing UI would take several days. |
| [Workout Player](https://github.com/Siphon880gh/workout-player) | Babel/JS, source and static public content, migration guide | No license reported or root license file; Nov 2024 | Timestamped media is a useful concept. No code incorporated. |
| [OpenHIIT](https://github.com/a-mabe/OpenHIIT) | Flutter platform projects, integration tests, serialized timers | MIT, Dec 2026 | Good general interval runner; child curriculum, media gating and TV layout would be new features. Multi-day integration. |

Dates are GitHub pushed_at snapshots, not measures of reliability. None of these projects' code or assets is bundled.

## Author a session

1. Add a skill with a stable ID and earlier dependencies in curriculum/techniques.json. Add its first teaching session before any later review.
2. Add an exercise to curriculum/exercises.json with a category, readiness requirements, optional numbers, cue, objective, parent observation, variants, safety limits and sources. Add an original card under public/cards or reference an existing one.
3. Add a film to curriculum/videos.json. Use a path under public for a permitted local file, or a YouTube video ID for the official player. Express start/end in seconds. Declare skills shown in the film, an exercise and a fallback image. Preview both ends, confirm the spoken cue, and review suitability before selecting an online window for a child.
4. Copy a lesson in curriculum/lessons, assign the next chronological ID, and edit each segment. The versioned lesson.schema.json defines its shape. Substep seconds sum to their containing interval. Repetition prompts allow early manual completion and have a time cap. Add a matching soundtrack key if the lesson needs another playlist.
5. Run the checks in docs/test-report.md and rebuild. Vite indexes all lesson files. Technical gates switch a drill to a known straight touch or basic rails; parent-selected substitutions use marching. The validator checks the full authored path before the UI applies substitutions.

The clock uses performance.now(), carrying delayed elapsed time across timed steps. It stops carrying time on entry to a video. Local and embedded media report their own positions; a stall or failure holds the lesson. On hidden tabs the UI pauses the clock and the player. The elapsed display is position on the *planned timeline*, so skipping a segment advances it. It does not measure minutes of physical activity. The progress store appends completed sessions and does not infer mastery from the calendar.

The final bag round can change its displayed exercise halfway through. A nested step can override the exercise and cue. Work-length adjustments scale the substeps proportionally. Original films are reproducible from animation cues in videos.json on a Mac with FFmpeg, Arial Bold and `uv run scripts/render_films.py`. Rendering is optional for normal use.
