import React, { useState } from "react";
import { formatTime } from "../lib/timeline";
import { languages, models, parseCaptionFile, transcribeFile, type TranscribeOptions } from "../lib/transcribe";
import type { Project } from "../types";
import { Field, Toggle } from "./fields";

type Props = {
  project: Project;
  update: (fn: (p: Project) => Project, record?: boolean) => void;
  seekToSec: (sec: number) => void;
};

const OPTS_KEY = "reel-editor:transcribe";

export const CaptionsPanel: React.FC<Props> = ({ project, update, seekToSec }) => {
  const [opts, setOpts] = useState<TranscribeOptions>(() => {
    try {
      return { model: "small", language: "ar", translateToEnglish: true, ...JSON.parse(localStorage.getItem(OPTS_KEY) ?? "{}") };
    } catch {
      return { model: "small", language: "ar", translateToEnglish: true };
    }
  });
  const [status, setStatus] = useState<{ text: string; progress: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const setOpt = (patch: Partial<TranscribeOptions>) => {
    const next = { ...opts, ...patch };
    setOpts(next);
    localStorage.setItem(OPTS_KEY, JSON.stringify(next));
  };

  // Every file used on the main track
  const used = project.media.filter((m) => m.kind !== "image" && project.main.some((c) => c.mediaId === m.id));

  const run = async (ids: string[]) => {
    setBusy(true);
    setError(null);
    try {
      for (const id of ids) {
        const media = project.media.find((m) => m.id === id);
        if (!media) continue;
        const captions = await transcribeFile(media.file, opts, (text, progress) =>
          setStatus({ text: `${media.name}: ${text}`, progress }),
        );
        update((p) => ({ ...p, media: p.media.map((m) => (m.id === id ? { ...m, captions } : m)) }));
      }
      setStatus(null);
    } catch (e) {
      setError((e as Error).message);
      setStatus(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pad">
      <p className="muted small">
        Speech is recognised on your own computer with Whisper. Nothing is uploaded. The first run downloads the model once.
      </p>
      <Field label="Spoken language">
        <select value={opts.language} onChange={(e) => setOpt({ language: e.target.value })}>
          {languages.map((l) => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
      </Field>
      <Toggle label="Translate captions into English" value={opts.translateToEnglish} onChange={(translateToEnglish) => setOpt({ translateToEnglish })} />
      <Field label="Model">
        <select value={opts.model} onChange={(e) => setOpt({ model: e.target.value as TranscribeOptions["model"] })}>
          {models.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
      </Field>
      <button className="primary" disabled={busy || used.length === 0} onClick={() => run(used.map((m) => m.id))}>
        {busy ? "Working…" : used.length === 0 ? "Add a clip to the timeline first" : "Create captions"}
      </button>
      {status ? (
        <div className="status">
          <div>{status.text}</div>
          <progress value={status.progress} max={1} />
        </div>
      ) : null}
      {error ? <div className="error">{error}</div> : null}

      <h4>Already have subtitles?</h4>
      <p className="muted small">Import an .srt, .vtt or captions .json for a clip, for example a translation done elsewhere. Timings must match the original file.</p>
      {used.map((m) => (
        <label key={m.id} className="import-row">
          <span className="media-name">{m.name}</span>
          <input
            type="file"
            accept=".srt,.vtt,.json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const captions = parseCaptionFile(f.name, await f.text());
                update((p) => ({ ...p, media: p.media.map((x) => (x.id === m.id ? { ...x, captions } : x)) }));
                setError(null);
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          />
        </label>
      ))}

      {used.filter((m) => m.captions).map((m) => (
        <div key={m.id} className="caption-editor">
          <h4>
            {m.name}
            <button className="small ghost" onClick={() => update((p) => ({ ...p, media: p.media.map((x) => (x.id === m.id ? { ...x, captions: null } : x)) }))}>
              Clear
            </button>
          </h4>
          <p className="muted small">Fix any word by typing over it. Times are in the original file.</p>
          <div className="words">
            {m.captions!.map((c, i) => (
              <div key={i} className="word-row">
                <button className="time ghost small" title="Jump here" onClick={() => {
                  // Find where this moment of the file sits on the timeline
                  let offset = 0;
                  for (const clip of project.main) {
                    const len = clip.trimEndSec - clip.trimStartSec;
                    const t = c.startMs / 1000;
                    if (clip.mediaId === m.id && t >= clip.trimStartSec && t < clip.trimEndSec) {
                      seekToSec(offset + t - clip.trimStartSec);
                      return;
                    }
                    offset += len;
                  }
                }}>
                  {formatTime(c.startMs / 1000)}
                </button>
                <input
                  dir="auto"
                  value={c.text}
                  onChange={(e) => {
                    const text = e.target.value;
                    update((p) => ({
                      ...p,
                      media: p.media.map((x) =>
                        x.id === m.id ? { ...x, captions: x.captions!.map((w, j) => (j === i ? { ...w, text } : w)) } : x,
                      ),
                    }), false);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
