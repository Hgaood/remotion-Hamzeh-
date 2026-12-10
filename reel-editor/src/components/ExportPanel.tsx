import { canRenderMediaOnWeb, renderMediaOnWeb } from "@remotion/web-renderer";
import React, { useState } from "react";
import { Reel } from "../composition/Reel";
import { timelineCaptions } from "../lib/timeline";
import { toSrt } from "../lib/transcribe";
import { FPS, HEIGHT, WIDTH, type Project } from "../types";
import { Field } from "./fields";

type Quality = "medium" | "high" | "very-high";

const download = (blob: Blob, name: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
};

export const ExportPanel: React.FC<{ project: Project; durationInFrames: number }> = ({ project, durationInFrames }) => {
  const [quality, setQuality] = useState<Quality>("high");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; size: number; blob: Blob } | null>(null);
  const [name, setName] = useState("reel");

  const exportVideo = async () => {
    setError(null);
    setResult(null);
    try {
      const support = await canRenderMediaOnWeb({ width: WIDTH, height: HEIGHT, container: "mp4", videoCodec: "h264" });
      if (!support.canRender) {
        throw new Error(support.issues.map((i) => i.message).join(" ") || "This browser can't export video. Try Chrome or Edge.");
      }
      setProgress(0);
      const { getBlob } = await renderMediaOnWeb({
        composition: {
          id: "reel",
          component: Reel,
          durationInFrames,
          fps: FPS,
          width: WIDTH,
          height: HEIGHT,
          defaultProps: { project },
        },
        inputProps: { project },
        container: "mp4",
        videoCodec: "h264",
        videoBitrate: quality,
        onProgress: ({ progress: p }) => setProgress(p),
        // Remotion is free for individuals and companies of up to 3 people.
        // A bigger company needs a license key from remotion.pro.
        licenseKey: "free-license",
      });
      const blob = await getBlob();
      setResult({ url: URL.createObjectURL(blob), size: blob.size, blob });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
    }
  };

  const captions = timelineCaptions(project);

  return (
    <div className="pad">
      <p className="muted small">Exports a 1080×1920 MP4 right here in your browser, ready for Instagram, TikTok or Shorts.</p>
      <Field label="File name">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Quality">
        <select value={quality} onChange={(e) => setQuality(e.target.value as Quality)}>
          <option value="medium">Medium (smaller file)</option>
          <option value="high">High</option>
          <option value="very-high">Very high (biggest file)</option>
        </select>
      </Field>
      <button className="primary" disabled={progress !== null || project.main.length === 0} onClick={exportVideo}>
        {progress !== null ? `Exporting ${Math.round(progress * 100)}%` : "Export MP4"}
      </button>
      {progress !== null ? <progress value={progress} max={1} /> : null}
      {error ? <div className="error">{error}</div> : null}
      {result ? (
        <div className="status">
          <video src={result.url} controls style={{ width: "100%", maxHeight: 320, background: "black" }} />
          <button className="primary" onClick={() => download(result.blob, `${name || "reel"}.mp4`)}>
            Download MP4 ({(result.size / 1024 / 1024).toFixed(1)} MB)
          </button>
        </div>
      ) : null}

      <h4>Captions file</h4>
      <button
        disabled={captions.length === 0}
        onClick={() => download(new Blob([toSrt(captions, project.style.captionChunkMs)], { type: "text/plain" }), `${name || "reel"}.srt`)}
      >
        Download .srt
      </button>
    </div>
  );
};
