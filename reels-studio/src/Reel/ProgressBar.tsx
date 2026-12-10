import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export const ProgressBar: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <div
        style={{
          height: 14,
          width: `${(frame / Math.max(1, durationInFrames - 1)) * 100}%`,
          backgroundColor: color,
        }}
      />
    </AbsoluteFill>
  );
};
