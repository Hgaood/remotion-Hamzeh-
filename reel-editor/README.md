# Reel Editor

A browser-based editor for turning interview clips into vertical reels (1080×1920), built on Remotion.
Everything runs on your computer: your files are never uploaded, captions are made on your GPU,
and the MP4 is exported right in the browser.

## Start it

```console
cd reel-editor
npm install --no-workspaces
npm run dev
```

Then open http://localhost:5173 in **Chrome or Edge**. Those browsers support the GPU
transcription and in-browser export the editor relies on.

## Making a reel

1. **Add your clip.** Drag the interview video onto the window, or click **+ Add files**.
   The first video goes straight onto the timeline. Landscape TV footage is shown whole with a blurred copy behind it.
2. **Cut it down.**
   - Click the ruler to move the playhead.
   - Press **S** to split, click the piece you don't want and press **Delete**.
   - Drag a clip's edges to trim it, or drag the clip itself to reorder.
   - **Ctrl+Z** undoes.
3. **Captions.** Open the **Captions** tab and pick the spoken language (Arabic by default).
   Keep "Translate captions into English" ticked and click **Create captions**. The first run downloads the
   speech model, which is cached after that. You can fix any word in the list. Captions follow your cuts automatically.
   If you already have a translated .srt, import it instead.
4. **Style.** In the **Style** tab, set the headline bar (e.g. "Why oil slid to $90"), your name strap,
   optional hook and end card, and the caption look and colours. Your style is remembered for the next reel.
5. **Extras.** Use **+ B-roll** on a file to cover the picture at the playhead (the interview audio keeps playing),
   **+ Text** for a text pop-up, and add an audio file to use as background music.
6. **Export.** Open the **Export** tab and click **Export MP4**, then **Download**. You can also download the captions as .srt.

## Shortcuts

| Key | Action |
| --- | --- |
| Space | Play / pause |
| S | Split at the playhead |
| Delete / Backspace | Remove the selected clip |
| Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z | Undo, redo |
| ← / → | Step one frame (hold Shift for one second) |

## How it's built

- `src/composition/` is the video itself, a Remotion composition: framing, captions, headline, name strap, hook, end card.
- `src/components/` is the editor UI: media bin, timeline and the inspector tabs.
- `src/lib/timeline.ts` lays clips out and keeps captions in sync with cuts.
- `src/lib/transcribe.ts` handles Whisper through `@remotion/whisper-webgpu`, plus .srt import and export.
- Preview uses `@remotion/player`. Export uses `@remotion/web-renderer`.

## Limits for now

- Projects aren't saved between sessions yet. Reloading the page clears the timeline, but your style is kept.
- Transcription needs a browser with WebGPU (recent Chrome or Edge).
- Very long exports run in the tab, so keep it open until it finishes.

Remotion is free for individuals and companies of up to 3 people. See `LICENSE.md` at the repo root.
