# Dedicated Samsung TV app

The 2021 QN90A target uses Tizen 6.0 and Chromium 76. Build from the project root with the Mac's reserved LAN IPv4 address.

```sh
npm ci
npm run build
npm run tv -- 192.0.2.10
node samsung/test.mjs
```

Replace the example address. The ordinary production build clears dist, so build TV last. The test copies the widget into a temporary directory and pairs a local Chrome instance with a separate phone browser. Actual Samsung rendering, key behavior and persistence require on-device testing.

On the studio Mac put the TV's reserved IPv4 address on a single line in tv-address.txt beside Start Rumble Junior.command and relaunch the updated studio. The relay accepts a local-file display only from that address. Use the pairing code on the TV with the Mac's /remote page. A new Mac IP requires rebuilding the widget.

Use Samsung Certificate Manager to create a Samsung TV profile with the connected TV's DUID. Keep signing files outside the project. Package and install dist/samsung with the active profile. The widget includes the exercise library, 24 lesson films and fallback cards. Arrow keys move focus, Enter selects or pauses, left and right move through workout steps, and Return goes back to the library or exits. Progress is local to this installation.

For TIDAL with AirPlay use the mirrored Mac studio described in [iMac setup](imac.md). The dedicated app plays local lesson media. Its pairing session has no Mac player binding.

[Samsung device setup](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html) · [Signing](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html) · [TV engine matrix](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html)
