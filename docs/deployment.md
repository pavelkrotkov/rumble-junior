# Mac and television

**Wireless gym setup:** Open **/tv** on the basement display and **/remote** on the iPhone. The phone controls lessons and opens the official TIDAL playlist. Each exercise now has its own looping movement demonstration. [Setup and playback controls](wireless.md).

Connect the Mac to HDMI, select the TV input and use macOS Displays to mirror or extend. For an extended display, drag Chrome to the TV before entering Full screen. In Sound → Output choose the HDMI device. Start TIDAL first, return to the workout, then press Start. Space pauses or resumes when the page has focus; left/right arrows move between segments. Tab and Enter operate buttons. Hiding the tab pauses the workout; returning requires Resume.

The production command and URL are in README. The server must remain running. If the port is occupied, open the existing local URL or stop the old studio before starting another one. Using another port creates a separate journal. If speech is unavailable, check Chrome/macOS voices and the Voice switch. If a film stalls, use Replay step, Easy march or Next. Keep the parent's own demo available.

## Optional home LAN trial

On a trusted home network start `npm start -- --host 0.0.0.0 --port 4173 --strictPort` and use the Mac's LAN IP and port in the TV browser. Scope any firewall allowance to the home network. The server is static and has no authentication. The TV stores its own journal. On the actual set check focus and OK, fullscreen, pause and next, local H.264, spoken cues, embeds and visibility on return. Browser, remote key handling and codec support vary by model. Use Mac/HDMI if direct browsing fails. The iPhone remote uses the LAN service. A native Tizen package remains optional.

[Samsung engine matrix](https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html) · [Samsung general specifications](https://developer.samsung.com/smarttv/develop/specifications/general-specifications.html)
