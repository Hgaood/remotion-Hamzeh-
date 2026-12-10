import type { MediaItem } from "../types";
import { uid } from "./timeline";

const kindOf = (file: File): MediaItem["kind"] | null => {
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type.startsWith("image/")) return "image";
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (["mp4", "mov", "webm", "mkv", "m4v"].includes(ext)) return "video";
  if (["mp3", "wav", "m4a", "aac", "ogg", "flac"].includes(ext)) return "audio";
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) return "image";
  return null;
};

// Files stay on your computer: they are opened as blob: URLs and never uploaded.
export const importFile = async (file: File): Promise<MediaItem | null> => {
  const kind = kindOf(file);
  if (!kind) return null;
  const src = URL.createObjectURL(file);
  const base = { id: uid(), name: file.name, kind, src, captions: null, file };

  if (kind === "image") {
    const img = new Image();
    img.src = src;
    await img.decode();
    return { ...base, durationSec: 0, width: img.naturalWidth, height: img.naturalHeight };
  }

  const el = document.createElement(kind === "video" ? "video" : "audio");
  el.preload = "metadata";
  el.src = src;
  await new Promise<void>((resolve, reject) => {
    el.onloadedmetadata = () => resolve();
    el.onerror = () => reject(new Error(`Could not read ${file.name}. Is it a supported format?`));
  });
  const v = el as HTMLVideoElement;
  return {
    ...base,
    durationSec: el.duration,
    width: kind === "video" ? v.videoWidth : 0,
    height: kind === "video" ? v.videoHeight : 0,
  };
};
