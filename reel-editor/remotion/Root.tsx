import React from "react";
import { Composition, staticFile } from "remotion";
import { setBoldFontUrl } from "../src/composition/font";
import { Reel } from "../src/composition/Reel";
import { totalFrames } from "../src/lib/timeline";
import { emptyProject, FPS, HEIGHT, WIDTH, type Project } from "../src/types";

setBoldFontUrl(staticFile("theboldfont.ttf"));

// Media paths in the job file are relative to the job folder; serve them from there.
const ServerReel: React.FC<{ project: Project }> = ({ project }) => {
  const resolved: Project = {
    ...project,
    media: project.media.map((m) => ({ ...m, src: m.src.startsWith("http") ? m.src : staticFile(m.src) })),
  };
  return <Reel project={resolved} />;
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Reel"
    component={ServerReel}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    durationInFrames={FPS}
    defaultProps={{ project: emptyProject }}
    calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props.project) })}
  />
);
