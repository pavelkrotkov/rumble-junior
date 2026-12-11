import http from "node:http";
import { networkInterfaces } from "node:os";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import sirv from "sirv";
import { attachWireless } from "./wireless.mjs";

const interfaces = networkInterfaces();
const defaultInterface = /interface:\s*(\S+)/.exec(
  execFileSync("/sbin/route", ["-n", "get", "default"], { encoding: "utf8" }),
)?.[1];
const devices = [
  ...new Set([defaultInterface, ...Object.keys(interfaces)]),
].filter((id) => /^en\d+$/.test(id));
const address = devices
  .flatMap((id) => interfaces[id] || [])
  .find((a) => a.family === "IPv4" && !a.internal)?.address;
if (!address)
  throw Error("Connect the iMac to the home network and start again.");
const files = sirv(fileURLToPath(new URL("../dist/", import.meta.url)), {
  single: true,
});
const server = http.createServer(files);
attachWireless(server);
server.on("error", (err) => {
  console.error(
    err.code === "EADDRINUSE"
      ? "The studio port is already in use. Check the existing studio window."
      : err.message,
  );
  process.exit(1);
});
server.listen(4173, address, () => {
  const url = "http://" + address + ":4173";
  console.log("iPhone remote: " + url + "/remote");
  console.log("Use the pairing code on this iMac’s studio window.");
  const app = spawn(
    process.execPath,
    [
      fileURLToPath(new URL("./tv-music/start.mjs", import.meta.url)),
      url + "/tv",
    ],
    { stdio: "inherit" },
  );
  app.on("exit", (code) => {
    server.close();
    process.exit(code ?? 1);
  });
  process.on("SIGTERM", () => app.kill());
});
