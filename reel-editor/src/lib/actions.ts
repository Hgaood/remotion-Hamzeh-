import { FPS, type MainClip, type Project } from "../types";
import type { Selection } from "./store";
import { clipAtFrame, mediaById, uid } from "./timeline";

const IMAGE_SECONDS = 3;

export const addToMain = (p: Project, mediaId: string): Project => {
  const media = mediaById(p, mediaId);
  if (!media || media.kind === "audio") return p;
  // Landscape footage (TV interviews) defaults to the blurred-background look
  const landscape = media.width > media.height;
  const clip: MainClip = {
    id: uid(),
    mediaId,
    trimStartSec: 0,
    trimEndSec: media.kind === "image" ? IMAGE_SECONDS : media.durationSec,
    zoom: 1,
    fit: landscape ? "blur" : "cover",
    focusX: 50,
  };
  return { ...p, main: [...p.main, clip] };
};

export const addBRoll = (p: Project, mediaId: string, atSec: number): Project => {
  const media = mediaById(p, mediaId);
  if (!media || media.kind === "audio") return p;
  const durationSec = media.kind === "image" ? IMAGE_SECONDS : Math.min(3, media.durationSec);
  return {
    ...p,
    bRoll: [...p.bRoll, { id: uid(), mediaId, startSec: atSec, durationSec, trimStartSec: 0 }],
  };
};

export const addText = (p: Project, atSec: number): Project => ({
  ...p,
  texts: [
    ...p.texts,
    {
      id: uid(),
      text: "Your text",
      startSec: atSec,
      durationSec: 3,
      yPercent: 40,
      fontSize: 72,
      color: "#FFFFFF",
      background: "",
    },
  ],
});

// Cut the main clip under the playhead into two pieces
export const splitAt = (p: Project, frame: number): Project => {
  const hit = clipAtFrame(p.main, frame);
  if (!hit) return p;
  const cutSec = hit.clip.trimStartSec + (frame - hit.from) / FPS;
  if (cutSec - hit.clip.trimStartSec < 0.1 || hit.clip.trimEndSec - cutSec < 0.1) return p;
  const left: MainClip = { ...hit.clip, trimEndSec: cutSec };
  const right: MainClip = { ...hit.clip, id: uid(), trimStartSec: cutSec };
  const main = p.main.flatMap((c) => (c.id === hit.clip.id ? [left, right] : [c]));
  return { ...p, main };
};

export const removeSelected = (p: Project, sel: Selection): Project => {
  if (!sel) return p;
  if (sel.kind === "main") return { ...p, main: p.main.filter((c) => c.id !== sel.id) };
  if (sel.kind === "broll") return { ...p, bRoll: p.bRoll.filter((c) => c.id !== sel.id) };
  return { ...p, texts: p.texts.filter((c) => c.id !== sel.id) };
};

export const moveMain = (p: Project, id: string, toIndex: number): Project => {
  const from = p.main.findIndex((c) => c.id === id);
  if (from === -1) return p;
  const main = [...p.main];
  const [clip] = main.splice(from, 1);
  main.splice(Math.max(0, Math.min(main.length, toIndex)), 0, clip);
  return { ...p, main };
};

export const removeMedia = (p: Project, mediaId: string): Project => ({
  ...p,
  media: p.media.filter((m) => m.id !== mediaId),
  main: p.main.filter((c) => c.mediaId !== mediaId),
  bRoll: p.bRoll.filter((c) => c.mediaId !== mediaId),
  musicMediaId: p.musicMediaId === mediaId ? null : p.musicMediaId,
});
