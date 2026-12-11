import { defineConfig } from "vite";
import { attachWireless } from "./scripts/wireless.mjs";
function wireless(server) {
  attachWireless(server.httpServer);
}
export default defineConfig({
  plugins: [
    {
      name: "studio-wireless",
      configureServer: wireless,
      configurePreviewServer: wireless,
    },
  ],
});
