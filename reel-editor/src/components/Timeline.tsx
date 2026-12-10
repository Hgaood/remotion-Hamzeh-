import React, { useRef, useState } from "react";
import { moveMain } from "../lib/actions";
import type { Selection } from "../lib/store";
import { formatTime, mainLayout, mediaById, timelineCaptions } from "../lib/timeline";
import { FPS, type Project } from "../types";

type Props = {
  project: Project;
  update: (fn: (p: Project) => Project, record?: boolean) => void;
  checkpoint: () => void;
  frame: number;
  durationInFrames: number;
  seek: (frame: number) => void;
  selection: Selection;
  setSelection: (s: Selection) => void;
};


// Drag helper: calls onMove with the horizontal distance in seconds
const useDrag = (pxPerSec: number) => {
  return (e: React.PointerEvent, onStart: () => void, onMove: (dSec: number) => void, onEnd?: (dSec: number) => void) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    let started = false;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (!started && Math.abs(dx) < 3) return;
      if (!started) {
        started = true;
        onStart();
      }
      onMove(dx / pxPerSec);
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (started) onEnd?.((ev.clientX - startX) / pxPerSec);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
};

export const Timeline: React.FC<Props> = ({
  project,
  update,
  checkpoint,
  frame,
  durationInFrames,
  seek,
  selection,
  setSelection,
}) => {
  const [pxPerSec, setPxPerSec] = useState(40);
  const [dragMain, setDragMain] = useState<{ id: string; dSec: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const drag = useDrag(pxPerSec);

  const totalSec = durationInFrames / FPS;
  const widthPx = Math.max(800, (totalSec + 10) * pxPerSec);
  const layout = mainLayout(project.main);
  const captions = timelineCaptions(project);

  const seekFromEvent = (e: React.PointerEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const sec = (e.clientX - rect.left) / pxPerSec;
    seek(Math.max(0, Math.min(durationInFrames - 1, Math.round(sec * FPS))));
  };

  const ticks: number[] = [];
  const step = pxPerSec >= 60 ? 1 : pxPerSec >= 20 ? 5 : 10;
  for (let s = 0; s <= totalSec + 10; s += step) ticks.push(s);

  const isSel = (kind: NonNullable<Selection>["kind"], id: string) => selection?.kind === kind && selection.id === id;

  return (
    <div className="timeline">
      <div className="timeline-toolbar">
        <span className="muted">
          {formatTime(frame / FPS)} / {formatTime(totalSec)}
        </span>
        <span className="muted hint">Space play · S split · Delete remove · Ctrl+Z undo</span>
        <label className="zoom">
          Zoom
          <input type="range" min={8} max={160} value={pxPerSec} onChange={(e) => setPxPerSec(Number(e.target.value))} />
        </label>
      </div>
      <div className="timeline-body">
        <div className="track-labels">
          <div className="ruler-label" />
          <div className="track-label">Main</div>
          <div className="track-label">B-roll</div>
          <div className="track-label">Text</div>
          <div className="track-label">Captions</div>
          <div className="track-label">Music</div>
        </div>
        <div className="timeline-scroll" ref={scrollRef}>
          <div style={{ width: widthPx, position: "relative" }}>
            {/* Ruler */}
            <div className="ruler" onPointerDown={seekFromEvent}>
              {ticks.map((s) => (
                <div key={s} className="tick" style={{ left: s * pxPerSec }}>
                  {formatTime(s).replace(/\.0$/, "")}
                </div>
              ))}
            </div>

            {/* Main track */}
            <div className="track" onPointerDown={(e) => { setSelection(null); seekFromEvent(e); }}>
              {layout.map(({ clip, from, frames }) => {
                const media = mediaById(project, clip.mediaId);
                const left = (from / FPS) * pxPerSec + (dragMain?.id === clip.id ? dragMain.dSec * pxPerSec : 0);
                const maxEnd = media && media.kind !== "image" ? media.durationSec : 600;
                return (
                  <div
                    key={clip.id}
                    className={`clip main ${isSel("main", clip.id) ? "selected" : ""} ${dragMain?.id === clip.id ? "dragging" : ""}`}
                    style={{ left, width: (frames / FPS) * pxPerSec }}
                    onPointerDown={(e) => {
                      setSelection({ kind: "main", id: clip.id });
                      drag(
                        e,
                        () => undefined,
                        (d) => setDragMain({ id: clip.id, dSec: d }),
                        (d) => {
                          setDragMain(null);
                          // Drop position decides the new order
                          const centerSec = from / FPS + (frames / FPS) / 2 + d;
                          const others = layout.filter((l) => l.clip.id !== clip.id);
                          const idx = others.filter((l) => (l.from + l.frames / 2) / FPS < centerSec).length;
                          update((p) => moveMain(p, clip.id, idx));
                        },
                      );
                    }}
                    title={media?.name}
                  >
                    <div
                      className="handle left"
                      onPointerDown={(e) => {
                        setSelection({ kind: "main", id: clip.id });
                        const start = clip.trimStartSec;
                        drag(e, checkpoint, (d) =>
                          update(
                            (p) => ({
                              ...p,
                              main: p.main.map((c) =>
                                c.id === clip.id
                                  ? { ...c, trimStartSec: Math.max(0, Math.min(c.trimEndSec - 0.2, start + d)) }
                                  : c,
                              ),
                            }),
                            false,
                          ),
                        );
                      }}
                    />
                    <span className="clip-name">{media?.name ?? "missing"}</span>
                    <div
                      className="handle right"
                      onPointerDown={(e) => {
                        setSelection({ kind: "main", id: clip.id });
                        const end = clip.trimEndSec;
                        drag(e, checkpoint, (d) =>
                          update(
                            (p) => ({
                              ...p,
                              main: p.main.map((c) =>
                                c.id === clip.id
                                  ? { ...c, trimEndSec: Math.min(maxEnd, Math.max(c.trimStartSec + 0.2, end + d)) }
                                  : c,
                              ),
                            }),
                            false,
                          ),
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* B-roll track */}
            <div className="track" onPointerDown={(e) => { setSelection(null); seekFromEvent(e); }}>
              {project.bRoll.map((b) => {
                const media = mediaById(project, b.mediaId);
                return (
                  <div
                    key={b.id}
                    className={`clip broll ${isSel("broll", b.id) ? "selected" : ""}`}
                    style={{ left: b.startSec * pxPerSec, width: b.durationSec * pxPerSec }}
                    onPointerDown={(e) => {
                      setSelection({ kind: "broll", id: b.id });
                      const start = b.startSec;
                      drag(e, checkpoint, (d) =>
                        update((p) => ({ ...p, bRoll: p.bRoll.map((c) => (c.id === b.id ? { ...c, startSec: Math.max(0, start + d) } : c)) }), false),
                      );
                    }}
                  >
                    <span className="clip-name">{media?.name}</span>
                    <div
                      className="handle right"
                      onPointerDown={(e) => {
                        setSelection({ kind: "broll", id: b.id });
                        const dur = b.durationSec;
                        const max = media && media.kind === "video" ? media.durationSec - b.trimStartSec : 600;
                        drag(e, checkpoint, (d) =>
                          update((p) => ({ ...p, bRoll: p.bRoll.map((c) => (c.id === b.id ? { ...c, durationSec: Math.min(max, Math.max(0.2, dur + d)) } : c)) }), false),
                        );
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Text track */}
            <div className="track" onPointerDown={(e) => { setSelection(null); seekFromEvent(e); }}>
              {project.texts.map((t) => (
                <div
                  key={t.id}
                  className={`clip text ${isSel("text", t.id) ? "selected" : ""}`}
                  style={{ left: t.startSec * pxPerSec, width: t.durationSec * pxPerSec }}
                  onPointerDown={(e) => {
                    setSelection({ kind: "text", id: t.id });
                    const start = t.startSec;
                    drag(e, checkpoint, (d) =>
                      update((p) => ({ ...p, texts: p.texts.map((c) => (c.id === t.id ? { ...c, startSec: Math.max(0, start + d) } : c)) }), false),
                    );
                  }}
                >
                  <span className="clip-name">{t.text}</span>
                  <div
                    className="handle right"
                    onPointerDown={(e) => {
                      setSelection({ kind: "text", id: t.id });
                      const dur = t.durationSec;
                      drag(e, checkpoint, (d) =>
                        update((p) => ({ ...p, texts: p.texts.map((c) => (c.id === t.id ? { ...c, durationSec: Math.max(0.2, dur + d) } : c)) }), false),
                      );
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Captions lane (read only, follows the main track) */}
            <div className="track captions-lane" onPointerDown={seekFromEvent}>
              {captions.map((c, i) => (
                <div
                  key={i}
                  className="word"
                  style={{ left: (c.startMs / 1000) * pxPerSec, width: Math.max(2, ((c.endMs - c.startMs) / 1000) * pxPerSec) }}
                  title={c.text}
                >
                  {pxPerSec > 50 ? c.text : ""}
                </div>
              ))}
            </div>

            {/* Music lane */}
            <div className="track" onPointerDown={seekFromEvent}>
              {project.musicMediaId ? (
                <div className="clip music" style={{ left: 0, width: totalSec * pxPerSec }}>
                  <span className="clip-name">{mediaById(project, project.musicMediaId)?.name} (loops)</span>
                </div>
              ) : null}
            </div>

            {/* Playhead */}
            <div className="playhead" style={{ left: (frame / FPS) * pxPerSec }} />
          </div>
        </div>
      </div>
    </div>
  );
};

