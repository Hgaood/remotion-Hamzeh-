import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TextOverlay } from "../types";
import { BoldFont, CleanFont } from "./font";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Hook: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const exit = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
      <div
        style={{
          maxWidth: 920,
          padding: "26px 44px",
          borderRadius: 26,
          backgroundColor: "rgba(0,0,0,0.85)",
          borderBottom: `10px solid ${accent}`,
          color: "white",
          fontFamily: BoldFont,
          fontSize: 82,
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

export const EndCard: React.FC<{ text: string; accent: string; standalone: boolean }> = ({ text, accent, standalone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        background: standalone
          ? "radial-gradient(circle at 50% 42%, #222a3a 0%, #07080b 70%)"
          : `rgba(0,0,0,${interpolate(enter, [0, 1], [0, 0.6])})`,
      }}
    >
      <div
        style={{
          fontFamily: BoldFont,
          fontSize: 92,
          color: "white",
          textAlign: "center",
          textTransform: "uppercase",
          padding: "0 80px",
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [80, 0])}px)`,
        }}
      >
        {text}
        <div style={{ height: 12, marginTop: 30, borderRadius: 6, backgroundColor: accent, transform: `scaleX(${enter})` }} />
      </div>
    </AbsoluteFill>
  );
};

export const ProgressBar: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <div style={{ height: 14, width: `${(frame / Math.max(1, durationInFrames - 1)) * 100}%`, backgroundColor: color }} />
    </AbsoluteFill>
  );
};

export const TextBox: React.FC<{ t: TextOverlay }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 8 });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: (height * t.yPercent) / 100 - t.fontSize, height: t.fontSize * 2 }}>
      <div
        style={{
          fontFamily: BoldFont,
          fontSize: t.fontSize,
          color: t.color,
          backgroundColor: t.background || undefined,
          padding: t.background ? "12px 28px" : 0,
          borderRadius: 18,
          textAlign: "center",
          maxWidth: 960,
          WebkitTextStroke: t.background ? undefined : `${Math.round(t.fontSize / 8)}px black`,
          paintOrder: "stroke",
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
        }}
      >
        {t.text}
      </div>
    </AbsoluteFill>
  );
};

// Bar along the top for the whole reel
export const Headline: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 12 });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 210 }}>
      <div
        dir="auto"
        style={{
          maxWidth: 960,
          padding: "22px 40px",
          borderRadius: 20,
          backgroundColor: "white",
          color: "black",
          fontFamily: CleanFont,
          fontWeight: 900,
          fontSize: 58,
          lineHeight: 1.15,
          textAlign: "center",
          boxShadow: `0 10px 0 ${accent}`,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [-40, 0])}px)`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

// Name and role strap, slides in from the left
export const NameStrap: React.FC<{ name: string; title: string; accent: string }> = ({ name, title, accent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 14 });
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ top: 1150, left: 60, height: "auto" }}>
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignSelf: "flex-start",
          borderLeft: `14px solid ${accent}`,
          backgroundColor: "rgba(0,0,0,0.82)",
          padding: "18px 30px",
          fontFamily: CleanFont,
          color: "white",
          opacity: exit,
          transform: `translateX(${interpolate(enter, [0, 1], [-700, 0])}px)`,
        }}
      >
        <div style={{ fontSize: 54, fontWeight: 900 }}>{name}</div>
        {title ? <div style={{ fontSize: 36, fontWeight: 600, opacity: 0.85 }}>{title}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
