# Basement TV and iPhone

**For the basement TV and direct iPhone music controls**, use the iMac launcher and mirror its studio window to the TV. [iMac setup and TV audio](imac.md).

The Mac serves the studio over the home network. Keep it awake while training. Connect the Samsung TV and iPhone to that network. Wi-Fi client isolation or guest Wi-Fi can keep devices from reaching each other.

1. On the TV, open the Samsung Internet browser at the Mac's studio address followed by **/tv**. Bookmark it. The display shows an eight-character pairing code. The TV runs the lesson and keeps the journal.
2. On the iPhone, open the same address followed by **/remote** in Safari. Enter the code on the TV. Choose a week, select a lesson, check the skills and press **Start lesson**. Use **Back**, **Next**, **Pause**, **Replay step** or **Easy march** on the phone. You can also save notes and mark completion there. Reloading the TV creates a new code.
3. Use the iMac launcher and mirrored display for TV music. The handset provides independent Play music and Pause music controls.

If a TV browser blocks autoplay or sound, activate the page once with the TV remote. If it cannot run the studio, mirror the Mac display wirelessly to an AirPlay-compatible TV using macOS Control Center, then open /tv on the Mac. The iPhone still uses /remote. Direct Samsung browsing, AirPlay and the family's authenticated audio route require a hardware trial.

## Start the wireless service

From the checkout run the following on a Mac using en0 for home Wi-Fi. Substitute the home-network interface if different. Use the printed Network URL on both devices. Accept the macOS incoming connection prompt if shown. No router port forwarding is needed.

```sh
npm ci
npm run build
npm start -- --host "$(ipconfig getifaddr en0)" --port 4173 --strictPort
```

The server pairs one display and one active remote in memory. A later phone pairing replaces the previous phone. Commands received after leaving the associated lesson step are ignored. If the phone loses Wi-Fi the TV continues; reopening the remote reconnects with the saved code while that TV session is open. Treat the pairing code as private to the household. Use the same TV browser address to retain its journal. A localhost Mac journal and a TV journal are stored separately.
