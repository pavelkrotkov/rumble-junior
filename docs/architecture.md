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
