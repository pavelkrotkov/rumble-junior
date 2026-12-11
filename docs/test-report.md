# Verification · 11 December 2026


| Command or check | Observed result |
|---|---|
| npm run validate | 24 lessons, 64 exercises, 15 skills and 29 playable media records. All references, lesson schemas, chronology, round bounds, substep durations and required fields passed. |
| npm run lint | Passed. |
| npm test | 15 passing Node tests. Fake monotonic time, delayed callbacks, navigation, media holds, completion, substep exercise changes, local storage and negative curriculum cases. |
| npm run build | TypeScript strict check and Vite production build passed. |
| npm run e2e | Seven passing Playwright tests using installed Google Chrome with a 1920×1080 viewport and a production preview server. |
| npm audit --audit-level=moderate | Zero known vulnerabilities reported for the lockfile at check time. |
| Live coach playback | Official embedded Jeffries stance segment opened and the lesson's countdown advanced with playback. |
| Private media | EPUB checksum verified before source removal. Three publisher PDFs parsed. Both ESA downloads have video streams and recorded hashes. All original MP4s were checked by the browser. |

Browser tests cover the first and a later lesson, native fullscreen, pause/resume, skip/replay paths, restart, adjusted timings, failed local and remote video, a blocked-internet workout, saved and repeated sessions, declined advanced skills, and all 24 local films. Automated time advances replace a real child's workout. Screenshots are in docs/screenshots.

Remaining field checks are a supervised child's trial, the actual TV/remote and HDMI audio routing, the household's authenticated TIDAL player and listening balance, and human suitability review of optional external clips. The written rules and a passing validator cannot grade a child's technique. The sampled adult Rumble videos have incomplete sequence evidence.

## Wireless and persona-review revision

Sixteen unit/validation tests and eight integration tests now cover the 64 animation sequences, links-only manifest, TV/phone pairing, reconnect, remote settings, pause and animated resume, exercise navigation, parent coaching context, note entry and saving. The phone-sized browser test uses a second independent browser context. See [persona findings and changes](parent-child-review.md) and [wireless setup](wireless.md). Actual Samsung/iPhone behavior and the household audio route still require a physical trial.

## iMac studio distribution

On the development Mac, curriculum validation, lint, production build, 16 unit tests and 10 Playwright tests passed. The production dependency audit reported zero vulnerabilities. A local media fixture exercised Play, Pause and resume through the player controls. A paired browser exercised music commands and exercise navigation independently. The native monitor identified the MacBook’s internal speakers as ineligible. Intel and Apple silicon executables are included. The Intel binaries were inspected but could not run on this development machine. The iMac launch, signed-in TIDAL playback and basement TV routing need an on-device check.
