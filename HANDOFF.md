# Rumble Junior · handoff

**Wireless gym setup:** Open **/tv** on the basement display and **/remote** on the iPhone. The phone controls lessons and opens the official TIDAL playlist. Each exercise now has its own looping movement demonstration. [Setup and playback controls](docs/wireless.md).

## Use it today

The local checkout is `~/dev/rumble-junior`. The `~/Projects/RumbleJunior` alias points to that checkout. Public source is at [pavelkrotkov/rumble-junior](https://github.com/pavelkrotkov/rumble-junior). The private family archive is `/Volumes/MacWD4/My Documents/Rumble Junior/`; open **START HERE.html** for its clickable index.

```sh
cd ~/dev/rumble-junior
npm ci
npm run build
npm start -- --host 127.0.0.1 --port 4173 --strictPort
```

Use [the studio](http://127.0.0.1:4173). For edits run `npm run dev`. Once dependencies and build exist, the last command alone starts production preview. No account or external drive is needed during class.

## Contents

- 12 weeks, two 21-minute sessions each. The 64 drills and 15 skill records cover stance and guard, straight hands, controlled steps, optional arcs in air, small defensive movement, games and parent-led assessment. See [lesson objectives](curriculum/overview.md) and [readiness guidance](docs/parent-guide.md).
- TypeScript and Vite, native DOM/CSS, independent monotonic clock, Ajv schema plus cross-reference checks, browser speech and Web Audio, local H.264 and the official YouTube iframe API. No runtime backend. Four main screens and a local coach journal.
- Start **W01-S01 Find your tracks** for a first session. Use **W09-S01 Lift the ribbon** to try the advanced presentation. The parent must enable prerequisite skills for the advanced exercise to appear. Preview reflects substitutions and custom durations.
- Three federation PDFs, the supplied EPUB, two intact ESA films, and copies of 24 original diagrams are in the private archive. Research records cover all brief URLs and additional sources. Twenty external windows are indexed for parent evaluation. Five coach windows can be selected inside matching lesson previews. The local illustrated clips are available for all sessions.
- TIDAL opens separately using the linked game-music playlist. Music volume and pausing are manual. No API secret, automatic ducking or adaptive music is required. [Music and limitations](docs/tidal-integration.md)
- Chrome fullscreen and local playback are verified. For the first gym trial, connect the Mac via HDMI, select HDMI audio and use Mac controls. Direct Samsung browsing and remote operation need the actual set. [Deployment](docs/deployment.md)
- Fifteen unit/validation and seven browser tests passed. The browser suite opens a film and saves a result for every lesson. Lint, production build and dependency audit passed. [Test evidence and screenshots](docs/test-report.md)
- No pending purchases. Lissenden is already in the private collection. [Purchase review](research/books-and-paid/PURCHASE-RECOMMENDATIONS.md)

## Next field checks

1. Run the first lesson together on HDMI. Check readability and whether glove changes need a longer recovery interval.
2. Review the child's own balance, comfort and enjoyment before adding the jab or any later skill. Save the parent's observations.
3. Audition any optional online instructional segment and music on the gym speakers. The external clip index includes suggested windows with incomplete human audio/content review. Adult video timing and exercise sequences have incomplete verification. The wireless phone remote is implemented; the hardware trial remains.
