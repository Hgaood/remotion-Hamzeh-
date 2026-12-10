import { makeTransform, scale, translateY } from "@remotion/animation-utils";
import { type Caption, createTikTokStyleCaptions, type TikTokPage } from "@remotion/captions";
import { fitText } from "@remotion/layout-utils";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Style } from "../types";
import { BoldFont, CleanFont } from "./font";

const CaptionPage: React.FC<{ page: TikTokPage; style: Style }> = ({ page, style }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const timeInMs = (frame / fps) * 1000;
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 5 });

  const fontFamily = style.captionFont === "bold" ? BoldFont : CleanFont;
  const fontWeight = style.captionFont === "bold" ? 400 : 800;
  // Short chunks sit on one line and shrink to fit; longer sentences wrap.
  const oneLine = style.captionWordHighlight;
  const fitted = oneLine
    ? fitText({
        fontFamily,
        fontWeight,
        text: page.text,
        withinWidth: width * 0.86,
        textTransform: style.captionUppercase ? "uppercase" : "none",
      }).fontSize
    : Infinity;
  const fontSize = Math.min(style.captionFontSize, fitted);

  return (
    <AbsoluteFill
      style={{
        top: (height * style.captionYPercent) / 100 - fontSize * 0.7,
        bottom: undefined,
        height: "auto",
        alignItems: "center",
      }}
    >
      <div
        dir="auto"
        style={{
          fontSize,
          fontFamily,
          fontWeight,
          lineHeight: 1.2,
          textAlign: "center",
          maxWidth: width * 0.88,
          textTransform: style.captionUppercase ? "uppercase" : "none",
          color: style.captionColor,
          WebkitTextStroke: `${Math.round(fontSize / 6)}px ${style.captionStrokeColor}`,
          paintOrder: "stroke",
          whiteSpace: oneLine ? "nowrap" : "normal",
          transform: makeTransform([
            scale(interpolate(enter, [0, 1], [0.8, 1])),
            translateY(interpolate(enter, [0, 1], [40, 0])),
          ]),
        }}
      >
        {page.tokens.map((t, i) => {
          const from = t.fromMs - page.startMs;
          const to = t.toMs - page.startMs;
          const active = style.captionWordHighlight && from <= timeInMs && to > timeInMs;
          return (
            <span
              key={`${t.fromMs}-${i}`}
              style={{ whiteSpace: "pre-wrap", color: active ? style.captionHighlightColor : style.captionColor }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ captions: Caption[]; style: Style }> = ({ captions, style }) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(
    () => createTikTokStyleCaptions({ combineTokensWithinMilliseconds: style.captionChunkMs, captions }),
    [captions, style.captionChunkMs],
  );

  return (
    <>
      {pages.map((page, index) => {
        const next = pages[index + 1] ?? null;
        const startFrame = Math.round((page.startMs / 1000) * fps);
        // Don't leave a caption hanging through a pause
        const lastWordEnd = page.tokens.length ? page.tokens[page.tokens.length - 1].toMs + 400 : Infinity;
        const endMs = Math.min(next ? next.startMs : Infinity, page.startMs + page.durationMs, lastWordEnd);
        const endFrame = Math.round((endMs / 1000) * fps);
        if (endFrame - startFrame <= 0) return null;
        return (
          <Sequence key={index} from={startFrame} durationInFrames={endFrame - startFrame} name="Caption">
            <CaptionPage page={page} style={style} />
          </Sequence>
        );
      })}
    </>
  );
};
