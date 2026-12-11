# Basement TV and iPhone

The Mac serves the studio over the home network. Keep it awake while training. Connect the Samsung TV and iPhone to that network. Wi-Fi client isolation or guest Wi-Fi can keep devices from reaching each other.

1. On the TV, open the Samsung Internet browser at the Mac's studio address followed by **/tv**. Bookmark it. The display shows an eight-character pairing code. The TV runs the lesson and keeps the journal.
2. On the iPhone, open the same address followed by **/remote** in Safari. Enter the code on the TV. Choose a week, select a lesson, check the skills and press **Start lesson**. Use **Back**, **Next**, **Pause**, **Replay step** or **Easy march** on the phone. You can also save notes and mark completion there. Reloading the TV creates a new code.
3. For the soundtrack, tap **Open playlist in TIDAL** on the iPhone. Press Play in the official player. Return to Safari for exercise controls. Pause or resume the music in TIDAL or iOS Now Playing. The TV continues when the phone changes apps or locks. The workout Pause button controls the lesson clock independently.
4. Play audio on the phone or select your basement speaker using Bluetooth, AirPlay or TIDAL Connect where supported. Some TVs change input when receiving AirPlay audio. If yours does, use the iPhone or a separate speaker to keep the workout visible. [TIDAL Connect](https://support.tidal.com/hc/en-us/articles/360004565898-Tidal-Connect) · [TIDAL AirPlay](https://support.tidal.com/hc/en-us/articles/115005868389-AirPlay-with-Tidal)

If a TV browser blocks autoplay or sound, activate the page once with the TV remote. If it cannot run the studio, mirror the Mac display wirelessly to an AirPlay-compatible TV using macOS Control Center, then open /tv on the Mac. The iPhone still uses /remote. Direct Samsung browsing, AirPlay and the family's authenticated audio route require a hardware trial.

## Start the wireless service

From the checkout run the following on a Mac using en0 for home Wi-Fi. Substitute the home-network interface if different. Use the printed Network URL on both devices. Accept the macOS incoming connection prompt if shown. No router port forwarding is needed.

```sh
npm ci
npm run build
npm start -- --host "$(ipconfig getifaddr en0)" --port 4173 --strictPort
```

The server pairs one display and one active remote in memory. A later phone pairing replaces the previous phone. Commands received after leaving the associated lesson step are ignored. If the phone loses Wi-Fi the TV continues; reopening the remote reconnects with the saved code while that TV session is open. Treat the pairing code as private to the household. Use the same TV browser address to retain its journal. A localhost Mac journal and a TV journal are stored separately.
