import { makeTransform, scale, translateY } from "@remotion/animation-utils";
import {
  Caption,
  createTikTokStyleCaptions,
  TikTokPage,
} from "@remotion/captions";
import { fitText } from "@remotion/layout-utils";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand } from "../brand/theme";
import { TheBoldFont } from "../load-font";

type Style = {
  fontSize: number;
  bottomOffset: number;
  color: string;
  highlightColor: string;
};

const CaptionPage: React.FC<{ page: TikTokPage; style: Style }> = ({
  page,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const timeInMs = (frame / fps) * 1000;

  const enter = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 5,
  });

  const fitted = fitText({
    fontFamily: TheBoldFont,
    text: page.text,
    withinWidth: width * 0.88,
    textTransform: "uppercase",
  });
  const fontSize = Math.min(style.fontSize, fitted.fontSize);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        top: undefined,
        bottom: style.bottomOffset,
        height: style.fontSize * 1.4,
      }}
    >
      <div
        style={{
          fontSize,
          fontFamily: TheBoldFont,
          textTransform: "uppercase",
          color: style.color,
          WebkitTextStroke: `${Math.round(fontSize / 6)}px ${brand.strokeColor}`,
          paintOrder: "stroke",
          transform: makeTransform([
            scale(interpolate(enter, [0, 1], [0.8, 1])),
            translateY(interpolate(enter, [0, 1], [40, 0])),
          ]),
        }}
      >
        {page.tokens.map((t, i) => {
          const from = t.fromMs - page.startMs;
          const to = t.toMs - page.startMs;
          const active = from <= timeInMs && to > timeInMs;
          return (
            <span
              key={`${t.fromMs}-${i}`}
              style={{
                whiteSpace: "pre",
                color: active ? style.highlightColor : style.color,
              }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{
  captions: Caption[];
  chunkMs: number;
  style: Style;
}> = ({ captions, chunkMs, style }) => {
  const { fps } = useVideoConfig();

  const { pages } = useMemo(
    () =>
      createTikTokStyleCaptions({
        combineTokensWithinMilliseconds: chunkMs,
        captions,
      }),
    [captions, chunkMs],
  );

  return (
    <>
      {pages.map((page, index) => {
        const next = pages[index + 1] ?? null;
        const startFrame = Math.round((page.startMs / 1000) * fps);
        const endFrame = Math.round(
          Math.min(
            next ? (next.startMs / 1000) * fps : Infinity,
            ((page.startMs + page.durationMs) / 1000) * fps,
          ),
        );
        const durationInFrames = endFrame - startFrame;
        if (durationInFrames <= 0) {
          return null;
        }
        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={durationInFrames}
            name="Caption"
          >
            <CaptionPage page={page} style={style} />
          </Sequence>
        );
      })}
    </>
  );
};
