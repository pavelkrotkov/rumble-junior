import { build } from "vite";
import { isIPv4 } from "node:net";
import { readFile, writeFile, copyFile } from "node:fs/promises";

const host = process.argv[2];
if (!isIPv4(host)) throw Error("Usage: npm run tv -- <studio IPv4>");
const outDir = "dist/samsung";
await build({
  configFile: false,
  base: "./",
  build: {
    outDir,
    emptyOutDir: true,
    target: "chrome76",
    cssTarget: "chrome76",
    lib: {
      entry: "src/main.ts",
      name: "Studio",
      formats: ["iife"],
      fileName: () => "studio.js",
      cssFileName: "studio",
    },
  },
});
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=1920">
<title>Rumble Junior</title><link rel="stylesheet" href="studio.css">
<link rel="stylesheet" href="tv.css"></head><body data-studio="${host}:4173">
<main id="app"></main><script src="studio.js"></script></body></html>`;
await writeFile(outDir + "/index.html", html);
const config = await readFile("samsung/config.xml", "utf8");
await writeFile(outDir + "/config.xml", config.replaceAll("STUDIO_HOST", host));
for (const f of ["tv.css", "icon.png"])
  await copyFile("samsung/" + f, outDir + "/" + f);
