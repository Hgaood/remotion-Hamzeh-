import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand } from "../brand/theme";
import { TheBoldFont } from "../load-font";

// The opening title that sits near the top for the first seconds.
export const Hook: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14 } });
  const exit = interpolate(
    frame,
    [durationInFrames - 6, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 260 }}>
      <div
        style={{
          maxWidth: 900,
          padding: "24px 40px",
          borderRadius: 24,
          backgroundColor: brand.hookBackground,
          color: brand.textColor,
          fontFamily: TheBoldFont,
          fontSize: 80,
          lineHeight: 1.1,
          textAlign: "center",
          textTransform: "uppercase",
          opacity: exit,
          transform: `scale(${interpolate(enter, [0, 1], [0.6, 1])})`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
