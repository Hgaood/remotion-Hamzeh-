import type { Caption } from "@remotion/captions";
import { FPS, type MainClip, type MediaItem, type Project } from "../types";

export const clipLengthSec = (c: MainClip) => Math.max(0, c.trimEndSec - c.trimStartSec);

export const clipFrames = (c: MainClip) => Math.max(1, Math.round(clipLengthSec(c) * FPS));

// Where each main clip starts on the timeline, in frames
export const mainLayout = (main: MainClip[]) => {
  let from = 0;
  return main.map((clip) => {
    const frames = clipFrames(clip);
    const item = { clip, from, frames };
    from += frames;
    return item;
  });
};

export const totalFrames = (p: Project) => {
  const mainEnd = mainLayout(p.main).reduce((acc, l) => l.from + l.frames, 0);
  const brollEnd = p.bRoll.reduce(
    (acc, b) => Math.max(acc, Math.round((b.startSec + b.durationSec) * FPS)),
    0,
  );
  const textEnd = p.texts.reduce(
    (acc, t) => Math.max(acc, Math.round((t.startSec + t.durationSec) * FPS)),
    0,
  );
  const ctaPad = p.style.ctaAfter && p.style.ctaText ? Math.round(p.style.ctaSeconds * FPS) : 0;
  return Math.max(FPS, mainEnd + ctaPad, brollEnd, textEnd);
};

export const mediaById = (p: Project, id: string): MediaItem | undefined =>
  p.media.find((m) => m.id === id);

// Captions are stored per file. This keeps only the words inside each trimmed
// clip and moves them to where that clip lands on the timeline, so cutting and
// reordering clips keeps the captions in sync automatically.
export const timelineCaptions = (p: Project): Caption[] => {
  const out: Caption[] = [];
  for (const { clip, from } of mainLayout(p.main)) {
    const media = mediaById(p, clip.mediaId);
    if (!media?.captions) continue;
    const startMs = clip.trimStartSec * 1000;
    const endMs = clip.trimEndSec * 1000;
    const offsetMs = (from / FPS) * 1000 - startMs;
    for (const c of media.captions) {
      const mid = (c.startMs + c.endMs) / 2;
      if (mid < startMs || mid >= endMs) continue;
      out.push({
        ...c,
        startMs: Math.max(c.startMs, startMs) + offsetMs,
        endMs: Math.min(c.endMs, endMs) + offsetMs,
        timestampMs: c.timestampMs === null ? null : c.timestampMs + offsetMs,
      });
    }
  }
  return out;
};

// Which main clip is under a timeline frame
export const clipAtFrame = (main: MainClip[], frame: number) =>
  mainLayout(main).find((l) => frame >= l.from && frame < l.from + l.frames) ?? null;

export const uid = () => Math.random().toString(36).slice(2, 10);

export const formatTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
};
