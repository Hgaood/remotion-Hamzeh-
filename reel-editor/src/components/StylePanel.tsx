import React from "react";
import { presets, type CaptionFont, type Project, type Style } from "../types";
import { Color, Field, Num, Toggle } from "./fields";

type Props = {
  project: Project;
  update: (fn: (p: Project) => Project, record?: boolean) => void;
};

export const StylePanel: React.FC<Props> = ({ project, update }) => {
  const s = project.style;
  const set = (patch: Partial<Style>) => update((p) => ({ ...p, style: { ...p.style, ...patch } }));
  return (
    <div className="pad">
      <Field label="Preset">
        <div className="row">
          {presets.map((pr) => (
            <button key={pr.name} className="small" onClick={() => set(pr.style)}>
              {pr.name}
            </button>
          ))}
        </div>
      </Field>

      <h4>Text on screen</h4>
      <Field label="Headline bar (stays on top the whole time)">
        <input dir="auto" type="text" value={s.headlineText} placeholder="e.g. Why oil slid to $90" onChange={(e) => set({ headlineText: e.target.value })} />
      </Field>
      <Field label="Name strap">
        <input type="text" value={s.nameText} placeholder="Your name" onChange={(e) => set({ nameText: e.target.value })} />
        <input type="text" value={s.nameTitle} placeholder="Your role" onChange={(e) => set({ nameTitle: e.target.value })} />
      </Field>
      <Field label="Name strap seconds">
        <Num value={s.nameSeconds} min={0} max={15} step={0.5} onChange={(nameSeconds) => set({ nameSeconds })} />
      </Field>
      <Field label="Hook (big title at the start)">
        <input dir="auto" type="text" value={s.hookText} placeholder="Leave empty for none" onChange={(e) => set({ hookText: e.target.value })} />
      </Field>
      <Field label="Hook seconds">
        <Num value={s.hookSeconds} min={0} max={10} step={0.5} onChange={(hookSeconds) => set({ hookSeconds })} />
      </Field>
      <Field label="End card">
        <input dir="auto" type="text" value={s.ctaText} placeholder="Leave empty for none" onChange={(e) => set({ ctaText: e.target.value })} />
      </Field>
      <Field label="End card seconds">
        <Num value={s.ctaSeconds} min={0} max={10} step={0.5} onChange={(ctaSeconds) => set({ ctaSeconds })} />
      </Field>

      <h4>Captions look</h4>
      <Toggle label="Show captions" value={s.showCaptions} onChange={(showCaptions) => set({ showCaptions })} />
      <Toggle label="Highlight the spoken word" value={s.captionWordHighlight} onChange={(captionWordHighlight) => set({ captionWordHighlight })} />
      <Toggle label="ALL CAPS" value={s.captionUppercase} onChange={(captionUppercase) => set({ captionUppercase })} />
      <Field label="Font">
        <select value={s.captionFont} onChange={(e) => set({ captionFont: e.target.value as CaptionFont })}>
          <option value="clean">Clean (works for Arabic)</option>
          <option value="bold">Bold display (English only)</option>
        </select>
      </Field>
      <Field label="Words per caption (milliseconds grouped)">
        <Num value={s.captionChunkMs} min={200} max={5000} step={100} slider onChange={(captionChunkMs) => set({ captionChunkMs })} />
      </Field>
      <Field label="Size">
        <Num value={s.captionFontSize} min={30} max={200} slider onChange={(captionFontSize) => set({ captionFontSize })} />
      </Field>
      <Field label="Height on screen (%)">
        <Num value={s.captionYPercent} min={5} max={95} slider onChange={(captionYPercent) => set({ captionYPercent })} />
      </Field>
      <Field label="Text colour">
        <Color value={s.captionColor} onChange={(captionColor) => set({ captionColor })} />
      </Field>
      <Field label="Highlight colour">
        <Color value={s.captionHighlightColor} onChange={(captionHighlightColor) => set({ captionHighlightColor })} />
      </Field>
      <Field label="Outline colour">
        <Color value={s.captionStrokeColor} onChange={(captionStrokeColor) => set({ captionStrokeColor })} />
      </Field>

      <h4>Brand</h4>
      <Field label="Accent colour">
        <Color value={s.accentColor} onChange={(accentColor) => set({ accentColor })} />
      </Field>
      <Field label="Background colour">
        <Color value={s.backgroundColor} onChange={(backgroundColor) => set({ backgroundColor })} />
      </Field>
      <Toggle label="Progress bar" value={s.showProgressBar} onChange={(showProgressBar) => set({ showProgressBar })} />

      <h4>Audio</h4>
      <Field label="Interview volume">
        <Num value={project.mainVolume} min={0} max={2} step={0.05} slider onChange={(mainVolume) => update((p) => ({ ...p, mainVolume }))} />
      </Field>
      <Field label="Music volume">
        <Num value={project.musicVolume} min={0} max={1} step={0.01} slider onChange={(musicVolume) => update((p) => ({ ...p, musicVolume }))} />
      </Field>
      <p className="muted small">Your style is remembered in this browser for the next reel.</p>
    </div>
  );
};
