import os from "node:os";
import path from "node:path";

// Kept outside the repo: whisper.cpp and the model are ~2 GB
export const WHISPER_DIR = process.env.WHISPER_DIR ?? path.join(os.homedir(), ".reel-pipeline", "whisper.cpp");
export const WHISPER_VERSION = "1.7.5";
// large-v3-turbo: best speed/accuracy for Arabic on CPU
export const WHISPER_MODEL = process.env.WHISPER_MODEL ?? "large-v3-turbo";
