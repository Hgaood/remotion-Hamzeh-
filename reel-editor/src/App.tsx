import { Player, type PlayerRef } from "@remotion/player";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { CaptionsPanel } from "./components/CaptionsPanel";
import { ClipPanel } from "./components/ClipPanel";
import { ExportPanel } from "./components/ExportPanel";
import { importFiles, MediaBin } from "./components/MediaBin";
import { StylePanel } from "./components/StylePanel";
import { Timeline } from "./components/Timeline";
import { Reel } from "./composition/Reel";
import { addText, removeSelected, splitAt } from "./lib/actions";
import { useProject, type Selection } from "./lib/store";
import { totalFrames } from "./lib/timeline";
import { FPS, HEIGHT, WIDTH } from "./types";

type Tab = "clip" | "style" | "captions" | "export";

export const App: React.FC = () => {
  const { project, update, checkpoint, undo, redo } = useProject();
  const [selection, setSelection] = useState<Selection>(null);
  const [frame, setFrame] = useState(0);
  const [tab, setTab] = useState<Tab>("style");
  const [toast, setToast] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const player = useRef<PlayerRef>(null);

  const durationInFrames = totalFrames(project);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    p.addEventListener("frameupdate", onFrame);
    return () => p.removeEventListener("frameupdate", onFrame);
  }, []);

  const seek = useCallback((f: number) => {
    player.current?.seekTo(f);
    setFrame(f);
  }, []);

  const showError = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 6000);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (e.code === "Space") {
        e.preventDefault();
        player.current?.toggle();
      } else if (e.key === "s" && !mod) {
        update((p) => splitAt(p, frame));
      } else if (e.key === "Delete" || e.key === "Backspace") {
        update((p) => removeSelected(p, selection));
        setSelection(null);
      } else if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (e.key === "ArrowLeft") {
        seek(Math.max(0, frame - (e.shiftKey ? FPS : 1)));
      } else if (e.key === "ArrowRight") {
        seek(Math.min(durationInFrames - 1, frame + (e.shiftKey ? FPS : 1)));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frame, selection, update, undo, redo, seek, durationInFrames]);

  useEffect(() => {
    if (selection) setTab("clip");
  }, [selection]);

  return (
    <div
      className={`app ${dragOver ? "drag-over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        importFiles(e.dataTransfer.files, update, showError);
      }}
    >
      <header className="topbar">
        <div className="brand">Reel Editor</div>
        <div className="row">
          <button className="small" onClick={() => update((p) => splitAt(p, frame))} title="Split at playhead (S)">✂ Split</button>
          <button className="small" onClick={() => update((p) => addText(p, frame / FPS))}>+ Text</button>
          <button className="small" onClick={undo} title="Ctrl+Z">↶ Undo</button>
          <button className="small" onClick={redo} title="Ctrl+Shift+Z">↷ Redo</button>
        </div>
        <button className="primary small" onClick={() => setTab("export")}>Export</button>
      </header>

      <div className="workspace">
        <MediaBin project={project} update={update} playheadSec={frame / FPS} onError={showError} />

        <div className="stage">
          <Player
            ref={player}
            component={Reel}
            inputProps={{ project }}
            durationInFrames={durationInFrames}
            fps={FPS}
            compositionWidth={WIDTH}
            compositionHeight={HEIGHT}
            controls
            style={{ height: "100%", aspectRatio: `${WIDTH} / ${HEIGHT}`, maxWidth: "100%" }}
            acknowledgeRemotionLicense
            clickToPlay={false}
          />
          {project.main.length === 0 ? (
            <div className="stage-empty">Drop a video anywhere to start</div>
          ) : null}
        </div>

        <div className="panel inspector">
          <div className="tabs">
            {(["clip", "style", "captions", "export"] as Tab[]).map((t) => (
              <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                {t === "clip" ? "Clip" : t === "style" ? "Style" : t === "captions" ? "Captions" : "Export"}
              </button>
            ))}
          </div>
          <div className="tab-body">
            {tab === "clip" ? <ClipPanel project={project} update={update} selection={selection} /> : null}
            {tab === "style" ? <StylePanel project={project} update={update} /> : null}
            {tab === "captions" ? (
              <CaptionsPanel project={project} update={update} seekToSec={(s) => seek(Math.round(s * FPS))} />
            ) : null}
            {tab === "export" ? <ExportPanel project={project} durationInFrames={durationInFrames} /> : null}
          </div>
        </div>
      </div>

      <Timeline
        project={project}
        update={update}
        checkpoint={checkpoint}
        frame={frame}
        durationInFrames={durationInFrames}
        seek={seek}
        selection={selection}
        setSelection={setSelection}
      />

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
};
