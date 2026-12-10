# Reels Studio

Your own editor for vertical reels (1080×1920), built on Remotion.
It takes one clip of you talking and adds:

- a **hook title** for the first seconds
- **word-by-word captions** with the spoken word highlighted (auto-transcribed with Whisper)
- **b-roll cut-aways** over the main clip
- optional **background music**
- a **progress bar** and an **end card** with your call to action

Everything is editable in Remotion Studio's Props panel, no code needed.

## Setup (once)

```console
cd reels-studio
npm install --no-workspaces
```

`--no-workspaces` is needed because this folder sits inside the Remotion repo.

## Making a reel

1. Put your clip in `public/`, e.g. `public/my-reel.mp4`. Put any b-roll and music in `public/` too.
2. Generate captions: `npm run captions` (first run downloads Whisper, ~1.5 GB).
   This writes `public/my-reel.json` next to your clip. You can open it and fix any wrong words.
3. Open the editor: `npm run dev`, then go to http://localhost:3000.
4. Select **Reel**, and in the Props panel set `src` to `my-reel.mp4`, write your hook,
   add b-roll entries, and adjust caption size, position and colours.
5. Render: click **Render** in Studio, or `npm run render` (writes `out/reel.mp4`).

To keep several reels side by side, duplicate the `<Composition>` in `src/Root.tsx` with a new `id`.

## Your brand

Edit `src/brand/theme.ts` for your accent colour, caption colours and handle.
Replace `public/theboldfont.ttf` to change the font.

## Language

Captions default to English (`medium.en`). For another language, change
`WHISPER_MODEL` to `"medium"` and `WHISPER_LANG` to your language code in `whisper-config.mjs`.

## Files

- `src/Root.tsx` – the list of reels shown in Studio
- `src/Reel/index.tsx` – how the layers stack up
- `src/Reel/schema.ts` – the editable settings and their defaults
- `src/Reel/Captions.tsx`, `Hook.tsx`, `EndCard.tsx`, `ProgressBar.tsx` – each visual piece

Remotion is free for individuals and companies of up to 3 people. See the repo's `LICENSE.md`.
