import type { Caption } from "@remotion/captions";
import {
  canUseWhisperWebGpu,
  downloadWhisperModel,
  resampleTo16Khz,
  toCaptions,
  transcribe,
} from "@remotion/whisper-webgpu";

export type TranscribeOptions = {
  model: "small" | "medium" | "large-v3-turbo" | "small.en" | "base";
  language: string; // e.g. "ar", "en"
  translateToEnglish: boolean;
};

export const models: { id: TranscribeOptions["model"]; label: string }[] = [
  { id: "small", label: "Small: any language, ~250 MB, recommended" },
  { id: "medium", label: "Medium: any language, more accurate, ~800 MB" },
  { id: "base", label: "Base: any language, fastest, less accurate" },
  { id: "small.en", label: "Small (English only)" },
];

export const languages: { code: string; label: string }[] = [
  { code: "ar", label: "Arabic" },
  { code: "en", label: "English" },
  { code: "fr", label: "French" },
  { code: "es", label: "Spanish" },
  { code: "de", label: "German" },
  { code: "ur", label: "Urdu" },
  { code: "hi", label: "Hindi" },
  { code: "tr", label: "Turkish" },
];

export const checkTranscriptionSupport = async () => {
  const r = await canUseWhisperWebGpu();
  return r.supported ? null : (r.detailedReason ?? "This browser can't run transcription. Try Chrome or Edge on a computer with a GPU.");
};

// Runs Whisper on your GPU inside the browser. Nothing is uploaded.
export const transcribeFile = async (
  file: Blob,
  opts: TranscribeOptions,
  onStatus: (text: string, progress: number) => void,
): Promise<Caption[]> => {
  const problem = await checkTranscriptionSupport();
  if (problem) throw new Error(problem);

  onStatus("Downloading speech model (first time only)", 0);
  await downloadWhisperModel({
    model: opts.model,
    onProgress: ({ progress }) => onStatus("Downloading speech model (first time only)", progress),
  });

  onStatus("Reading audio", 0);
  const channelWaveform = await resampleTo16Khz({
    file,
    onProgress: (p) => onStatus("Reading audio", p),
  });

  onStatus(opts.translateToEnglish ? "Transcribing and translating to English" : "Transcribing", 0);
  const englishOnly = opts.model.endsWith(".en");
  const result = await transcribe({
    channelWaveform,
    model: opts.model,
    language: englishOnly ? undefined : opts.language,
    task: opts.translateToEnglish && !englishOnly ? "translate" : "transcribe",
  });
  const { captions } = toCaptions({ whisperWebGpuOutput: result });
  onStatus("Done", 1);
  return captions;
};

// Standard subtitle file, handy for uploading captions to Instagram/YouTube
export const toSrt = (captions: Caption[], chunkMs: number) => {
  const lines: string[] = [];
  let group: Caption[] = [];
  const flush = () => {
    if (!group.length) return;
    lines.push(String(lines.length / 4 + 1));
    lines.push(`${srtTime(group[0].startMs)} --> ${srtTime(group[group.length - 1].endMs)}`);
    lines.push(group.map((c) => c.text).join("").trim());
    lines.push("");
    group = [];
  };
  for (const c of captions) {
    if (group.length && c.endMs - group[0].startMs > chunkMs) flush();
    group.push(c);
  }
  flush();
  return lines.join("\n");
};

const srtTime = (ms: number) => {
  const t = Math.max(0, Math.round(ms));
  const h = Math.floor(t / 3600000);
  const m = Math.floor((t % 3600000) / 60000);
  const s = Math.floor((t % 60000) / 1000);
  const r = t % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
};

const parseSrtTime = (t: string) => {
  const m = t.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return (+m[1] * 3600 + +m[2] * 60 + +m[3]) * 1000 + +m[4].padEnd(3, "0").slice(0, 3);
};

// Turn a subtitle file (.srt / .vtt) or a captions .json into word captions.
// Words inside one subtitle line get evenly spread timings.
export const parseCaptionFile = (name: string, text: string): Caption[] => {
  if (name.toLowerCase().endsWith(".json")) {
    const data = JSON.parse(text) as Caption[];
    if (!Array.isArray(data)) throw new Error("This .json isn't a list of captions.");
    return data;
  }
  const out: Caption[] = [];
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split("\n").filter((l) => l.trim() !== "");
    const timeIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeIdx === -1) continue;
    const [a, b] = lines[timeIdx].split("-->");
    const startMs = parseSrtTime(a);
    const endMs = parseSrtTime(b);
    const words = lines
      .slice(timeIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .split(/\s+/)
      .filter(Boolean);
    const per = (endMs - startMs) / Math.max(1, words.length);
    words.forEach((w, i) => {
      const s = startMs + i * per;
      out.push({ text: (out.length ? " " : "") + w, startMs: s, endMs: s + per, timestampMs: s + per / 2, confidence: null });
    });
  }
  if (!out.length) throw new Error("No subtitles found in this file.");
  return out;
};
