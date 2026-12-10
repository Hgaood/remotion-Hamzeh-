import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { brand } from "../brand/theme";

// Everything in here shows up as an editable control in Remotion Studio's
// right-hand "Props" panel, so you can tweak a reel without touching code.
export const reelSchema = z.object({
  // Your main clip (talking head, voice-over footage, etc.) in public/
  src: z.string(),

  // Big title on screen for the first seconds to stop the scroll
  hookText: z.string(),
  hookSeconds: z.number().min(0).max(10),

  // Captions
  showCaptions: z.boolean(),
  // How long one caption "page" stays up. ~200 = one word at a time,
  // ~1200 = a short phrase at a time
  captionChunkMs: z.number().min(100).max(3000),
  captionFontSize: z.number().min(40).max(200),
  // Distance from the bottom of the frame, in pixels (1920 tall)
  captionBottomOffset: z.number().min(0).max(1500),
  captionColor: zColor(),
  captionHighlightColor: zColor(),

  // Cut-aways that cover the main clip for a moment (audio keeps playing)
  bRoll: z.array(
    z.object({
      src: z.string(),
      startSeconds: z.number().min(0),
      durationSeconds: z.number().min(0.1),
    }),
  ),

  // Optional background music in public/, e.g. "music.mp3". Leave empty for none
  musicSrc: z.string(),
  musicVolume: z.number().min(0).max(1),

  // Progress bar along the top
  showProgressBar: z.boolean(),
  accentColor: zColor(),

  // End card shown over the last seconds
  ctaText: z.string(),
  ctaSeconds: z.number().min(0).max(10),
});

export type ReelProps = z.infer<typeof reelSchema>;

export const defaultReelProps: Omit<ReelProps, "src"> = {
  hookText: "Stop scrolling, this one matters",
  hookSeconds: 2.5,
  showCaptions: true,
  captionChunkMs: 800,
  captionFontSize: 110,
  captionBottomOffset: 420,
  captionColor: brand.textColor,
  captionHighlightColor: brand.accentColor,
  bRoll: [],
  musicSrc: "",
  musicVolume: 0.12,
  showProgressBar: true,
  accentColor: brand.accentColor,
  ctaText: `Follow ${brand.handle} for more`,
  ctaSeconds: 2.5,
};
