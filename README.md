# Rumble Junior

**Wireless gym setup:** Open **/tv** on the basement display and **/remote** on the iPhone. The phone controls lessons and opens the official TIDAL playlist. Each exercise now has its own looping movement demonstration. [Setup and playback controls](docs/wireless.md).

A parent-led home boxing and movement studio for a seven-year-old. The 24 lessons alternate a bag or air station with movement games. Each baseline lesson runs 21 minutes. The Mac runs the workout locally and can display it on a television over HDMI.

![Workout screen](docs/screenshots/advanced-bag.png)

## Run the studio

Use Node 24 or newer and npm. From the checkout:

```sh
npm ci
npm run build
npm start -- --host 127.0.0.1 --port 4173 --strictPort
```

Open [the studio](http://127.0.0.1:4173). Use this same address and browser every time to keep the parent journal together. For development use `npm run dev`. After installation, the studio, films and journal work without an internet connection.

Choose Week 1 → **Find your tracks** → **Start**. Full screen is available during the workout. For an advanced demonstration, preview Week 9 → **Lift the ribbon** and select the skills already demonstrated. The running order adjusts when a skill is unchecked.

- [Parent guide](docs/parent-guide.md) and [24-lesson programme](curriculum/overview.md)
- [HDMI, Samsung browser and troubleshooting](docs/deployment.md)
- [Music](docs/tidal-integration.md)
- [Authoring and architecture](docs/architecture.md)
- [Research](research/SOURCES.md), [source audit](docs/source-audit.md) and [permissions](docs/licensing.md)
- [Test results](docs/test-report.md) and [handoff](HANDOFF.md)
