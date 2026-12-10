import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TheBoldFont } from "../load-font";

// Call to action over the last seconds of the reel.
export const EndCard: React.FC<{ text: string; accentColor: string }> = ({
  text,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: `rgba(0,0,0,${interpolate(enter, [0, 1], [0, 0.55])})`,
      }}
    >
      <div
        style={{
          fontFamily: TheBoldFont,
          fontSize: 90,
          color: "white",
          textAlign: "center",
          textTransform: "uppercase",
          padding: "0 80px",
          transform: `translateY(${interpolate(enter, [0, 1], [80, 0])}px)`,
          opacity: enter,
        }}
      >
        {text}
        <div
          style={{
            height: 12,
            marginTop: 30,
            borderRadius: 6,
            backgroundColor: accentColor,
            transform: `scaleX(${enter})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
