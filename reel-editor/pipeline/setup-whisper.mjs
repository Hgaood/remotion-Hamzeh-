// Installs whisper.cpp and the speech model once. Run: node pipeline/setup-whisper.mjs
import { downloadWhisperModel, installWhisperCpp } from "@remotion/install-whisper-cpp";
import { WHISPER_DIR, WHISPER_MODEL, WHISPER_VERSION } from "./config.mjs";

await installWhisperCpp({ to: WHISPER_DIR, version: WHISPER_VERSION });
await downloadWhisperModel({ folder: WHISPER_DIR, model: WHISPER_MODEL });
console.log("Whisper ready in", WHISPER_DIR);
