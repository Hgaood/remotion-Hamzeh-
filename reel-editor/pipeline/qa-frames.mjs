// Grabs frames from a finished reel so it can be checked by eye.
//   node pipeline/qa-frames.mjs <reel.mp4> <out.png> [count=8]
import { execFileSync } from "node:child_process";

const [video, out, count = "8"] = process.argv.slice(2);
const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]).toString());
const n = Number(count);
const every = dur / n;
execFileSync("ffmpeg", [
  "-y", "-loglevel", "error", "-i", video,
  "-vf", `fps=1/${every.toFixed(3)},scale=270:-2,drawtext=text='%{pts\\:hms}':x=6:y=6:fontcolor=white:box=1:boxcolor=black@0.6:fontsize=14,tile=${Math.min(n, 4)}x${Math.ceil(n / 4)}`,
  "-frames:v", "1", out,
]);
console.log("wrote", out);
