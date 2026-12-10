import { Caption } from "@remotion/captions";
import { getVideoMetadata } from "@remotion/media-utils";
import React, { useCallback, useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  cancelRender,
  getStaticFiles,
  OffthreadVideo,
  Sequence,
  staticFile,
  useDelayRender,
  useVideoConfig,
  watchStaticFile,
} from "remotion";
import { loadFont } from "../load-font";
import { Captions } from "./Captions";
import { EndCard } from "./EndCard";
import { Hook } from "./Hook";
import { NoCaptionFile } from "./NoCaptionFile";
import { ProgressBar } from "./ProgressBar";
import { ReelProps } from "./schema";

export const FPS = 30;

// Lets you type "clip.mp4" or a full URL in the props panel
const resolve = (src: string) =>
  src.startsWith("http") || src.startsWith("/") ? src : staticFile(src);

// The reel is as long as your main clip.
export const calculateReelMetadata: CalculateMetadataFunction<
  ReelProps
> = async ({ props }) => {
  const metadata = await getVideoMetadata(resolve(props.src));
  return {
    fps: FPS,
    durationInFrames: Math.max(1, Math.floor(metadata.durationInSeconds * FPS)),
  };
};

// "public/clip.mp4" -> "public/clip.json" (written by `npm run captions`)
const captionFileFor = (src: string) =>
  src.replace(/\.(mp4|mkv|mov|webm)$/, ".json");

const fileExists = (src: string) => getStaticFiles().some((f) => f.src === src);

export const Reel: React.FC<ReelProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const src = resolve(props.src);
  const captionFile = captionFileFor(src);

  const [captions, setCaptions] = useState<Caption[]>([]);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading captions"));

  const load = useCallback(async () => {
    try {
      await loadFont();
      if (fileExists(captionFile)) {
        const res = await fetch(captionFile);
        setCaptions((await res.json()) as Caption[]);
      } else {
        setCaptions([]);
      }
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [captionFile, continueRender, handle]);

  useEffect(() => {
    load();
    const w = watchStaticFile(captionFile, () => load());
    return () => w.cancel();
  }, [load, captionFile]);

  const hookFrames = Math.round(props.hookSeconds * fps);
  const ctaFrames = Math.min(
    durationInFrames,
    Math.round(props.ctaSeconds * fps),
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill>
        <OffthreadVideo src={src} style={{ objectFit: "cover" }} />
      </AbsoluteFill>

      {props.bRoll.map((b, i) => (
        <Sequence
          key={i}
          name={`B-roll ${i + 1}`}
          from={Math.round(b.startSeconds * fps)}
          durationInFrames={Math.max(1, Math.round(b.durationSeconds * fps))}
        >
          <AbsoluteFill>
            <OffthreadVideo
              muted
              src={resolve(b.src)}
              style={{ objectFit: "cover" }}
            />
          </AbsoluteFill>
        </Sequence>
      ))}

      {props.musicSrc ? (
        <Audio src={resolve(props.musicSrc)} volume={props.musicVolume} loop />
      ) : null}

      {props.showCaptions ? (
        <Captions
          captions={captions}
          chunkMs={props.captionChunkMs}
          style={{
            fontSize: props.captionFontSize,
            bottomOffset: props.captionBottomOffset,
            color: props.captionColor,
            highlightColor: props.captionHighlightColor,
          }}
        />
      ) : null}

      {hookFrames > 0 && props.hookText ? (
        <Sequence name="Hook" durationInFrames={hookFrames}>
          <Hook text={props.hookText} />
        </Sequence>
      ) : null}

      {ctaFrames > 0 && props.ctaText ? (
        <Sequence name="End card" from={durationInFrames - ctaFrames}>
          <EndCard text={props.ctaText} accentColor={props.accentColor} />
        </Sequence>
      ) : null}

      {props.showProgressBar ? <ProgressBar color={props.accentColor} /> : null}

      {props.showCaptions && !fileExists(captionFile) ? (
        <NoCaptionFile />
      ) : null}
    </AbsoluteFill>
  );
};
