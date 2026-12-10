// Renders finished reels from an edit file.
//   node pipeline/render.mjs <jobDir>/edit.json [reelId]
//
// edit.json (written by Claude after reading the transcript):
// {
//   "source": "interview.mp4",              // relative to the job folder
//   "language": "ar",
//   "defaults": { "nameText": "Hamzeh", "nameTitle": "...", ... any Style field },
//   "reels": [{
//     "id": "glut",
//     "style": { "headlineText": "Why oil slid to $90", ... },
//     "segments": [{ "start": 12.4, "end": 31.0, "fit": "blur", "focusX": 50, "zoom": 1 }],
//     "captions": [{ "start": 12.5, "end": 15.2, "text": "English line" }],  // file time
//     "instagramCaption": "..."
//   }]
// }
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const [editPath, only] = process.argv.slice(2);
if (!editPath) {
  console.error("Usage: node pipeline/render.mjs <edit.json> [reelId]");
  process.exit(1);
}
const jobDir = path.dirname(path.resolve(editPath));
const edit = JSON.parse(fs.readFileSync(editPath, "utf8"));

// Fonts the composition needs, served from the job folder
fs.copyFileSync(path.join(root, "public", "theboldfont.ttf"), path.join(jobDir, "theboldfont.ttf"));

const probe = JSON.parse(
  execFileSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", path.join(jobDir, edit.source)]).toString(),
);
const vstream = probe.streams.find((s) => s.codec_type === "video");
const durationSec = Number(probe.format.duration);

// Each subtitle line becomes one caption that appears as a whole
const lineToCaption = (line) => ({
  text: " " + line.text.trim(), // leading space marks a new caption
  startMs: line.start * 1000,
  endMs: line.end * 1000,
  timestampMs: ((line.start + line.end) / 2) * 1000,
  confidence: null,
});

const { defaultStyle, presets } = await import("./style-defaults.mjs");

const entry = path.join(root, "remotion", "index.ts");
console.log("Bundling…");
const serveUrl = await bundle({ entryPoint: entry, publicDir: jobDir });
const browserExecutable = process.env.REMOTION_CHROME ?? undefined;

fs.mkdirSync(path.join(jobDir, "out"), { recursive: true });
for (const reel of edit.reels) {
  if (only && reel.id !== only) continue;
  const captions = reel.captions.map(lineToCaption);
  const project = {
    media: [
      {
        id: "src",
        name: edit.source,
        kind: "video",
        src: edit.source,
        durationSec,
        width: vstream.width,
        height: vstream.height,
        captions,
      },
      ...(edit.music ? [{ id: "music", name: edit.music, kind: "audio", src: edit.music, durationSec: 0, width: 0, height: 0, captions: null }] : []),
    ],
    main: reel.segments.map((s, i) => ({
      id: `${reel.id}-${i}`,
      mediaId: "src",
      trimStartSec: s.start,
      trimEndSec: s.end,
      zoom: s.zoom ?? 1,
      fit: s.fit ?? "blur",
      focusX: s.focusX ?? 50,
    })),
    bRoll: [],
    texts: reel.texts ?? [],
    musicMediaId: edit.music ? "music" : null,
    musicVolume: edit.musicVolume ?? 0.08,
    mainVolume: 1,
    style: { ...defaultStyle, ...presets.interview, ...(edit.defaults ?? {}), ...(reel.style ?? {}) },
  };
  fs.writeFileSync(path.join(jobDir, "out", `${reel.id}.project.json`), JSON.stringify(project, null, 1));
  const inputProps = { project };
  const composition = await selectComposition({ serveUrl, id: "Reel", inputProps, browserExecutable });
  const outFile = path.join(jobDir, "out", `${reel.id}.mp4`);
  let lastPct = -1;
  console.log(`Rendering ${reel.id} (${(composition.durationInFrames / composition.fps).toFixed(1)}s)…`);
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: outFile,
    inputProps,
    browserExecutable,
    crf: 18,
    audioBitrate: "192k",
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 10) * 10;
      if (pct !== lastPct) {
        lastPct = pct;
        process.stdout.write(`  ${pct}%`);
      }
    },
  });
  process.stdout.write("\n");
  if (reel.instagramCaption) fs.writeFileSync(path.join(jobDir, "out", `${reel.id}.caption.txt`), reel.instagramCaption + "\n");
  console.log("  ->", outFile);
}
