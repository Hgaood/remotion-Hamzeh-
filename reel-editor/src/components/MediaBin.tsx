import React, { useRef } from "react";
import { addBRoll, addToMain, removeMedia } from "../lib/actions";
import { importFile } from "../lib/media";
import { formatTime } from "../lib/timeline";
import type { Project } from "../types";

type Props = {
  project: Project;
  update: (fn: (p: Project) => Project) => void;
  playheadSec: number;
  onError: (msg: string) => void;
};

export const importFiles = async (
  files: FileList | File[],
  update: Props["update"],
  onError: Props["onError"],
) => {
  for (const file of Array.from(files)) {
    try {
      const item = await importFile(file);
      if (!item) {
        onError(`${file.name} isn't a video, audio or image file.`);
        continue;
      }
      update((p) => {
        let next = { ...p, media: [...p.media, item] };
        // First video goes straight onto the timeline
        if (item.kind === "video" && p.main.length === 0) next = addToMain(next, item.id);
        if (item.kind === "audio" && !p.musicMediaId) next = { ...next, musicMediaId: item.id };
        return next;
      });
    } catch (e) {
      onError((e as Error).message);
    }
  }
};

export const MediaBin: React.FC<Props> = ({ project, update, playheadSec, onError }) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="panel media-bin">
      <div className="panel-title">
        Media
        <button className="primary small" onClick={() => input.current?.click()}>
          + Add files
        </button>
      </div>
      <input
        ref={input}
        type="file"
        multiple
        accept="video/*,audio/*,image/*"
        hidden
        onChange={(e) => {
          if (e.target.files) importFiles(e.target.files, update, onError);
          e.target.value = "";
        }}
      />
      {project.media.length === 0 ? (
        <p className="muted empty">
          Drop your interview clip, b-roll and music here. Files stay on your computer.
        </p>
      ) : null}
      <ul className="media-list">
        {project.media.map((m) => (
          <li key={m.id} className="media-item">
            <div className="media-thumb">
              {m.kind === "video" ? <video src={m.src} muted preload="metadata" /> : null}
              {m.kind === "image" ? <img src={m.src} alt="" /> : null}
              {m.kind === "audio" ? <span>♪</span> : null}
            </div>
            <div className="media-info">
              <div className="media-name" title={m.name}>{m.name}</div>
              <div className="muted small">
                {m.kind}
                {m.durationSec ? ` · ${formatTime(m.durationSec)}` : ""}
                {m.width ? ` · ${m.width}×${m.height}` : ""}
                {m.captions ? ` · ${m.captions.length} words` : ""}
              </div>
              <div className="media-actions">
                {m.kind !== "audio" ? (
                  <>
                    <button className="small" onClick={() => update((p) => addToMain(p, m.id))}>+ Main</button>
                    <button className="small" onClick={() => update((p) => addBRoll(p, m.id, playheadSec))}>+ B-roll</button>
                  </>
                ) : (
                  <button className="small" onClick={() => update((p) => ({ ...p, musicMediaId: p.musicMediaId === m.id ? null : m.id }))}>
                    {project.musicMediaId === m.id ? "Remove music" : "Use as music"}
                  </button>
                )}
                <button className="small ghost" onClick={() => update((p) => removeMedia(p, m.id))} title="Remove">✕</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
