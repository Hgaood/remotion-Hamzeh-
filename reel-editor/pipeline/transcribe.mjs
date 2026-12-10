// Transcribes a clip with word timestamps and writes files for the edit step.
//   node pipeline/transcribe.mjs <video> <jobDir> [language=ar]
// Writes: <jobDir>/words.json (word captions in file time)
//         <jobDir>/transcript.txt (readable lines with timestamps)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { toCaptions, transcribe } from "@remotion/install-whisper-cpp";
import { WHISPER_DIR, WHISPER_MODEL, WHISPER_VERSION } from "./config.mjs";

const [video, jobDir, language = "ar"] = process.argv.slice(2);
if (!video || !jobDir) {
  console.error("Usage: node pipeline/transcribe.mjs <video> <jobDir> [language]");
  process.exit(1);
}
fs.mkdirSync(jobDir, { recursive: true });
const wav = path.join(jobDir, "audio16k.wav");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", video, "-ar", "16000", "-ac", "1", wav]);

const output = await transcribe({
  inputPath: wav,
  model: WHISPER_MODEL,
  whisperPath: WHISPER_DIR,
  whisperCppVersion: WHISPER_VERSION,
  tokenLevelTimestamps: true,
  splitOnWord: true,
  language,
  printOutput: false,
  translateToEnglish: false,
  additionalArgs: ["--threads", String(Math.max(1, (await import("node:os")).cpus().length))],
});
const { captions } = toCaptions({ whisperCppOutput: output });
fs.writeFileSync(path.join(jobDir, "words.json"), JSON.stringify(captions, null, 1));

// Group words into readable lines: break on pauses, sentence ends or long lines
const fmt = (ms) => {
  const s = ms / 1000;
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;
};
const lines = [];
let cur = [];
const flush = () => {
  if (!cur.length) return;
  lines.push(`[${fmt(cur[0].startMs)}-${fmt(cur[cur.length - 1].endMs)}] ${cur.map((c) => c.text).join("").trim()}`);
  cur = [];
};
for (const c of captions) {
  const prev = cur[cur.length - 1];
  if (prev && (c.startMs - prev.endMs > 700 || cur.length >= 14 || /[.?!؟]$/.test(prev.text.trim()))) flush();
  cur.push(c);
}
flush();
fs.writeFileSync(path.join(jobDir, "transcript.txt"), lines.join("\n") + "\n");
fs.rmSync(wav);
console.log(`${captions.length} words, ${lines.length} lines -> ${jobDir}`);
