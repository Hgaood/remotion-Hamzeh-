import { Audio, Video } from "@remotion/media";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Img, interpolate, Sequence, useDelayRender, useVideoConfig } from "remotion";
import { mainLayout, mediaById, timelineCaptions } from "../lib/timeline";
import type { Fit, MediaItem, Project } from "../types";
import { Captions } from "./Captions";
import { loadBoldFont } from "./font";
import { EndCard, Headline, Hook, NameStrap, ProgressBar, TextBox } from "./Overlays";

const Visual: React.FC<{
  media: MediaItem;
  trimStartSec: number;
  muted: boolean;
  volume: number;
  zoom: number;
  fit: Fit;
  focusX: number;
  background: string;
}> = ({ media, trimStartSec, muted, volume, zoom, fit, focusX, background }) => {
  const { fps, width, height, durationInFrames: clipFrames } = useVideoConfig();
  // Short fade at each cut so the audio doesn't click
  const fadeVolume = (f: number) =>
    volume * interpolate(f, [0, 3, clipFrames - 3, clipFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const trimBefore = Math.round(trimStartSec * fps);
  const zoomTransform = zoom !== 1 ? `scale(${zoom})` : undefined;

  const layer = (objectFit: "cover" | "contain", extra: React.CSSProperties, layerMuted: boolean) =>
    media.kind === "image" ? (
      <Img src={media.src} style={{ width: "100%", height: "100%", objectFit, ...extra }} />
    ) : (
      <Video
        src={media.src}
        trimBefore={trimBefore}
        muted={layerMuted}
        volume={layerMuted ? 0 : clipFrames > 8 ? fadeVolume : volume}
        objectFit={objectFit}
        style={{ width: "100%", height: "100%", ...extra }}
      />
    );

  if (fit === "cover") {
    const aspect = media.width && media.height ? media.width / media.height : width / height;
    if (aspect <= width / height) {
      return <AbsoluteFill>{layer("cover", { transform: zoomTransform }, muted)}</AbsoluteFill>;
    }
    // Wider than the frame: lay the picture out full height and slide it to keep the chosen part
    const scaledWidth = height * aspect;
    const left = -(scaledWidth - width) * (focusX / 100);
    return (
      <AbsoluteFill style={{ overflow: "hidden", transform: zoomTransform }}>
        <div style={{ position: "absolute", top: 0, left, width: scaledWidth, height }}>
          {layer("cover", {}, muted)}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: background }}>
      {fit === "blur" ? (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          {layer("cover", { filter: "blur(40px) brightness(0.55)", transform: "scale(1.2)" }, true)}
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ transform: zoomTransform }}>{layer("contain", {}, muted)}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Reel: React.FC<{ project: Project }> = ({ project }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const { style } = project;
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading font"));

  useEffect(() => {
    loadBoldFont().then(() => continueRender(handle));
  }, [continueRender, handle]);

  const captions = useMemo(() => timelineCaptions(project), [project]);
  const music = project.musicMediaId ? mediaById(project, project.musicMediaId) : undefined;
  const hookFrames = Math.round(style.hookSeconds * fps);
  const ctaFrames = Math.min(durationInFrames, Math.round(style.ctaSeconds * fps));

  return (
    <AbsoluteFill style={{ backgroundColor: style.backgroundColor }}>
      {mainLayout(project.main).map(({ clip, from, frames }) => {
        const media = mediaById(project, clip.mediaId);
        if (!media) return null;
        return (
          <Sequence key={clip.id} from={from} durationInFrames={frames} name={media.name}>
            <Visual
              media={media}
              trimStartSec={clip.trimStartSec}
              muted={false}
              volume={project.mainVolume}
              zoom={clip.zoom}
              fit={clip.fit}
              focusX={clip.focusX ?? 50}
              background={style.backgroundColor}
            />
          </Sequence>
        );
      })}

      {project.bRoll.map((b) => {
        const media = mediaById(project, b.mediaId);
        if (!media) return null;
        return (
          <Sequence
            key={b.id}
            from={Math.round(b.startSec * fps)}
            durationInFrames={Math.max(1, Math.round(b.durationSec * fps))}
            name={`B-roll: ${media.name}`}
          >
            <Visual
              media={media}
              trimStartSec={b.trimStartSec}
              muted
              volume={0}
              zoom={1}
              fit="cover"
              focusX={50}
              background={style.backgroundColor}
            />
          </Sequence>
        );
      })}

      {music ? <Audio src={music.src} volume={project.musicVolume} loop /> : null}

      {style.showCaptions ? <Captions captions={captions} style={style} /> : null}

      {project.texts.map((t) => (
        <Sequence
          key={t.id}
          from={Math.round(t.startSec * fps)}
          durationInFrames={Math.max(1, Math.round(t.durationSec * fps))}
          name={`Text: ${t.text}`}
        >
          <TextBox t={t} />
        </Sequence>
      ))}

      {style.headlineText ? <Headline text={style.headlineText} accent={style.accentColor} /> : null}

      {style.nameText && style.nameSeconds > 0 ? (
        <Sequence from={Math.round(0.5 * fps)} durationInFrames={Math.round(style.nameSeconds * fps)} name="Name strap">
          <NameStrap name={style.nameText} title={style.nameTitle} accent={style.accentColor} />
        </Sequence>
      ) : null}

      {hookFrames > 0 && style.hookText ? (
        <Sequence durationInFrames={hookFrames} name="Hook">
          <Hook text={style.hookText} accent={style.accentColor} />
        </Sequence>
      ) : null}

      {ctaFrames > 0 && style.ctaText ? (
        <Sequence from={durationInFrames - ctaFrames} name="End card">
          <EndCard text={style.ctaText} accent={style.accentColor} standalone={style.ctaAfter} />
        </Sequence>
      ) : null}

      {style.showProgressBar ? <ProgressBar color={style.accentColor} /> : null}
    </AbsoluteFill>
  );
};
