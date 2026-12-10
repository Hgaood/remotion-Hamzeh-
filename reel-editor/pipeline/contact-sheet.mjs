// Makes a grid of frames so the editor (Claude) can see the shots and choose framing.
//   node pipeline/contact-sheet.mjs <video> <out.png> [everySeconds=10] [from] [to]
import { execFileSync } from "node:child_process";

const [video, out, every = "10", from, to] = process.argv.slice(2);
const args = ["-y", "-loglevel", "error"];
if (from) args.push("-ss", from);
if (to) args.push("-to", to);
args.push(
  "-i", video,
  "-vf", `fps=1/${every},scale=480:-2,drawtext=text='%{pts\\:hms}':x=8:y=8:fontcolor=white:box=1:boxcolor=black@0.6:fontsize=20,tile=4x4`,
  "-frames:v", "1", out,
);
execFileSync("ffmpeg", args);
console.log("wrote", out);
