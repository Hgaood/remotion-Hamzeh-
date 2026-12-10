# Reel pipeline playbook

How Claude turns one of Hamzeh's interview clips into finished vertical reels.
Hamzeh only sends the clip and approves the result.

## 0. One-time setup (per machine)

```console
cd reel-editor
npm install --no-workspaces
node pipeline/setup-whisper.mjs        # builds whisper.cpp, downloads large-v3-turbo (~1.6 GB)
```

If Node can't reach huggingface.co through a proxy, download the model with curl into
`~/.reel-pipeline/whisper.cpp/ggml-large-v3-turbo.bin`.
Rendering needs Chrome. Set `REMOTION_CHROME` to a Chrome Headless Shell binary if Remotion can't download one.

## 1. Receive the clip

- Hamzeh uploads the video in the project chat. Copy it to a job folder: `jobs/<date>-<outlet>/source.mp4`.
  Keep jobs outside the repo, for example in `/mnt/project-files/reels/`.
- Note the outlet, programme, date, anchor and topic from his message or the clip itself.

## 2. Transcribe

```console
node pipeline/transcribe.mjs <job>/source.mp4 <job> ar
```

This writes `words.json` (word timings) and `transcript.txt` (timestamped lines). It runs at roughly
2× real time on 4 CPU cores.

## 3. Look at the shots

```console
node pipeline/contact-sheet.mjs <job>/source.mp4 <job>/sheet.png 15
```

Open the sheet. Note when Hamzeh is full-frame, in split-screen (and on which side), or when the anchor is on screen.

## 4. Choose the moments and translate

Read `transcript.txt` end to end, then pick 1 to 3 reels of 30 to 60 seconds each. Each one needs:

- **A clear single point**, ideally a number or a strong claim (for example "Brent slid from $110 to $90").
- **A clean start**, not mid-sentence, with no anchor question unless it's needed for context.
- **A clean end** on a full stop, with no trailing "and…".
- **Cuts** that drop ums, repeats and tangents. Several segments per reel are fine, as long as they still read naturally.
- **Hamzeh on screen** for most of it. Prefer segments where he's speaking.

Translate the chosen Arabic into natural, concise English yourself. Write it as a native speaker would say it,
and keep the numbers exact. Split it into caption lines of at most about 8 words / 42 characters, timed to the
Arabic words they cover (use `words.json`). Lines can't cross a cut.

## 5. Write the edit file

`<job>/edit.json`. See the header of `pipeline/render.mjs` for the format. Per reel:

- `segments`: start and end in seconds of the source file. `fit` is `"cover"` with `focusX` set when Hamzeh is
  in one half of a split-screen (0 = left, 100 = right), and `"blur"` for full-width shots, where cropping would lose him.
- `captions`: English lines in source-file time.
- `style.headlineText`: 3 to 7 words, the takeaway (for example "Why oil slid to $90").
- `defaults.nameTitle`: his role as the outlet introduced him.
- `instagramCaption`: in the format of the Muse doc. Open with a thank-you to the outlet and its handle, then
  "In a nutshell:" with 2 to 3 bullets, then "Interview in Arabic with English captions." Add notes for anything
  unconfirmed (handles, dates).

## 6. Render

```console
REMOTION_CHROME=... node pipeline/render.mjs <job>/edit.json
```

Outputs go to `<job>/out/<id>.mp4`, plus `<id>.caption.txt`.

## 7. Check every reel before sending

```console
node pipeline/qa-frames.mjs <job>/out/<id>.mp4 <job>/out/<id>-qa.png 12
```

Look at the sheet and confirm all of these:

- [ ] Hamzeh's face is in frame in every shot, and nothing important is cropped.
- [ ] Captions sit fully inside the frame, don't overlap the name strap or the burnt-in TV graphics, and are readable.
- [ ] Every caption matches what is being said at that moment. Spot-check 3 lines against `words.json`.
- [ ] The headline has no typos and isn't covering a face.
- [ ] The reel starts and ends on complete sentences (check the first and last caption lines).
- [ ] The duration is between 15 and 90 seconds.
- [ ] Audio is present (`ffprobe` shows an aac stream) and there are no jumps at the cuts.

Fix the edit file and re-render if anything fails. Then send the MP4s and caption drafts to Hamzeh for approval.
Never post anything anywhere without his explicit approval.
