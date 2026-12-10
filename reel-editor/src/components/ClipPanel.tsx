import React from "react";
import type { Selection } from "../lib/store";
import { formatTime, mediaById } from "../lib/timeline";
import type { Fit, Project } from "../types";
import { Color, Field, Num } from "./fields";

type Props = {
  project: Project;
  update: (fn: (p: Project) => Project, record?: boolean) => void;
  selection: Selection;
};

export const ClipPanel: React.FC<Props> = ({ project, update, selection }) => {
  if (!selection) {
    return (
      <div className="muted pad">
        Click a clip on the timeline to edit it. Move the playhead and press <b>S</b> to split, then select a piece and press{" "}
        <b>Delete</b> to cut it out. Drag a clip to reorder it, or drag its edges to trim it.
      </div>
    );
  }

  if (selection.kind === "main") {
    const clip = project.main.find((c) => c.id === selection.id);
    if (!clip) return null;
    const media = mediaById(project, clip.mediaId);
    const set = (patch: Partial<typeof clip>) =>
      update((p) => ({ ...p, main: p.main.map((c) => (c.id === clip.id ? { ...c, ...patch } : c)) }));
    return (
      <div className="pad">
        <h4>{media?.name}</h4>
        <Field label="Framing" hint="For landscape TV footage, 'Blurred background' keeps the whole picture.">
          <select value={clip.fit} onChange={(e) => set({ fit: e.target.value as Fit })}>
            <option value="blur">Blurred background</option>
            <option value="bars">Solid background</option>
            <option value="cover">Fill frame (crop)</option>
          </select>
        </Field>
        {clip.fit === "cover" ? (
          <Field label="Keep which part (left to right)" hint="Slide to keep the speaker in frame.">
            <Num value={clip.focusX ?? 50} min={0} max={100} slider onChange={(focusX) => set({ focusX })} />
          </Field>
        ) : null}
        <Field label="Zoom (punch-in)">
          <Num value={clip.zoom} min={1} max={3} step={0.05} slider onChange={(zoom) => set({ zoom })} />
        </Field>
        <Field label={`Start in file (${formatTime(clip.trimStartSec)})`}>
          <Num value={clip.trimStartSec} min={0} max={clip.trimEndSec - 0.2} step={0.1} onChange={(v) => set({ trimStartSec: Math.max(0, Math.min(clip.trimEndSec - 0.2, v)) })} />
        </Field>
        <Field label={`End in file (${formatTime(clip.trimEndSec)})`}>
          <Num
            value={clip.trimEndSec}
            min={clip.trimStartSec + 0.2}
            max={media?.durationSec || 600}
            step={0.1}
            onChange={(v) => set({ trimEndSec: Math.min(media?.durationSec || 600, Math.max(clip.trimStartSec + 0.2, v)) })}
          />
        </Field>
      </div>
    );
  }

  if (selection.kind === "broll") {
    const b = project.bRoll.find((c) => c.id === selection.id);
    if (!b) return null;
    const media = mediaById(project, b.mediaId);
    const set = (patch: Partial<typeof b>) =>
      update((p) => ({ ...p, bRoll: p.bRoll.map((c) => (c.id === b.id ? { ...c, ...patch } : c)) }));
    return (
      <div className="pad">
        <h4>B-roll: {media?.name}</h4>
        <p className="muted small">Covers the main picture. The main audio keeps playing.</p>
        <Field label="Starts at (seconds on timeline)">
          <Num value={b.startSec} min={0} step={0.1} onChange={(v) => set({ startSec: Math.max(0, v) })} />
        </Field>
        <Field label="Duration (seconds)">
          <Num value={b.durationSec} min={0.2} step={0.1} onChange={(v) => set({ durationSec: Math.max(0.2, v) })} />
        </Field>
        {media?.kind === "video" ? (
          <Field label="Start in file (seconds)">
            <Num value={b.trimStartSec} min={0} max={media.durationSec} step={0.1} onChange={(v) => set({ trimStartSec: Math.max(0, v) })} />
          </Field>
        ) : null}
      </div>
    );
  }

  const t = project.texts.find((c) => c.id === selection.id);
  if (!t) return null;
  const set = (patch: Partial<typeof t>) =>
    update((p) => ({ ...p, texts: p.texts.map((c) => (c.id === t.id ? { ...c, ...patch } : c)) }));
  return (
    <div className="pad">
      <h4>Text</h4>
      <Field label="Text">
        <textarea dir="auto" rows={3} value={t.text} onChange={(e) => set({ text: e.target.value })} />
      </Field>
      <Field label="Starts at (seconds)">
        <Num value={t.startSec} min={0} step={0.1} onChange={(v) => set({ startSec: Math.max(0, v) })} />
      </Field>
      <Field label="Duration (seconds)">
        <Num value={t.durationSec} min={0.2} step={0.1} onChange={(v) => set({ durationSec: Math.max(0.2, v) })} />
      </Field>
      <Field label="Height on screen (%)">
        <Num value={t.yPercent} min={5} max={95} slider onChange={(yPercent) => set({ yPercent })} />
      </Field>
      <Field label="Size">
        <Num value={t.fontSize} min={24} max={200} slider onChange={(fontSize) => set({ fontSize })} />
      </Field>
      <Field label="Colour">
        <Color value={t.color} onChange={(color) => set({ color })} />
      </Field>
      <Field label="Box behind text (empty for none)">
        <Color value={t.background} onChange={(background) => set({ background })} />
      </Field>
    </div>
  );
};
