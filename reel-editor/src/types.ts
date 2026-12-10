import type { Caption } from "@remotion/captions";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// A file you dropped into the editor
export type MediaItem = {
  id: string;
  name: string;
  kind: "video" | "audio" | "image";
  src: string; // blob: URL
  durationSec: number; // 0 for images
  width: number;
  height: number;
  // Word timings in the file's own time (ms from the start of the file)
  captions: Caption[] | null;
  // The original file, kept for transcription
  file: File;
};

// A piece of a video on the main track. Main track pieces play back to back.
export type MainClip = {
  id: string;
  mediaId: string;
  trimStartSec: number;
  trimEndSec: number;
  // 1 = normal, >1 = punch-in zoom
  zoom: number;
  // How a landscape clip fills the vertical frame
  fit: Fit;
  // With "cover": which part of a wide picture to keep, 0 = left edge, 100 = right edge
  focusX: number;
};

// cover: crop to fill the frame. blur: whole picture in the middle, blurred copy behind it.
// bars: whole picture in the middle, solid background behind it.
export type Fit = "cover" | "blur" | "bars";

// A cut-away that covers the main track for a moment (muted)
export type BRollClip = {
  id: string;
  mediaId: string;
  startSec: number; // position on the timeline
  durationSec: number;
  trimStartSec: number;
};

export type TextOverlay = {
  id: string;
  text: string;
  startSec: number;
  durationSec: number;
  yPercent: number; // 0 = top, 100 = bottom
  fontSize: number;
  color: string;
  background: string; // "" for none
};

// bold: chunky display font (Latin only). clean: heavy system sans that also covers Arabic.
export type CaptionFont = "bold" | "clean";

export type Style = {
  // Bar at the top for the whole reel, e.g. "Why oil fell to $90"
  headlineText: string;
  // Name strap, e.g. your name and role
  nameText: string;
  nameTitle: string;
  nameSeconds: number;
  hookText: string;
  hookSeconds: number;
  ctaText: string;
  ctaSeconds: number;
  // Show the end card after the video instead of over its last seconds
  ctaAfter: boolean;
  showCaptions: boolean;
  captionChunkMs: number;
  captionFontSize: number;
  captionYPercent: number;
  captionColor: string;
  captionHighlightColor: string;
  captionStrokeColor: string;
  captionUppercase: boolean;
  captionFont: CaptionFont;
  // Highlight the word being spoken (best for transcribed speech, not translations)
  captionWordHighlight: boolean;
  accentColor: string;
  showProgressBar: boolean;
  backgroundColor: string;
};

export type Project = {
  media: MediaItem[];
  main: MainClip[];
  bRoll: BRollClip[];
  texts: TextOverlay[];
  musicMediaId: string | null;
  musicVolume: number;
  mainVolume: number;
  style: Style;
};

export const defaultStyle: Style = {
  headlineText: "",
  nameText: "Hamzeh",
  nameTitle: "Energy & macro analyst",
  nameSeconds: 4,
  hookText: "",
  hookSeconds: 2.5,
  ctaText: "Follow for more",
  ctaSeconds: 2.5,
  ctaAfter: true,
  showCaptions: true,
  captionChunkMs: 1400,
  captionFontSize: 70,
  captionYPercent: 72,
  captionColor: "#FFFFFF",
  captionHighlightColor: "#FFD400",
  captionStrokeColor: "#000000",
  captionUppercase: false,
  captionFont: "clean",
  captionWordHighlight: true,
  accentColor: "#FFD400",
  showProgressBar: true,
  backgroundColor: "#000000",
};

export type Preset = { name: string; style: Partial<Style> };

export const presets: Preset[] = [
  {
    name: "Interview (translated captions)",
    style: {
      captionUppercase: false,
      captionFont: "clean",
      captionWordHighlight: false,
      captionChunkMs: 2200,
      captionFontSize: 62,
      captionYPercent: 72,
      showProgressBar: false,
    },
  },
  {
    name: "Talking head (bold word captions)",
    style: {
      captionUppercase: true,
      captionFont: "bold",
      captionWordHighlight: true,
      captionChunkMs: 800,
      captionFontSize: 110,
      captionYPercent: 70,
      showProgressBar: true,
    },
  },
];

export const emptyProject: Project = {
  media: [],
  main: [],
  bRoll: [],
  texts: [],
  musicMediaId: null,
  musicVolume: 0.15,
  mainVolume: 1,
  style: { ...defaultStyle, ...presets[0].style },
};
