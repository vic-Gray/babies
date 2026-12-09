# Our 2026 Wrapped

A static love story: 9 photo slides, a numbers slide and a finale.

## Run it

Serve the folder over http. Do not open `index.html` with `file://` — the video
download (canvas + MediaRecorder) needs an http origin.

```bash
npx serve . -l 3000      # or: npm run dev
# or
python3 -m http.server 3000
```

Then open http://127.0.0.1:3000

## Media

- `photos/01.jpg` … `photos/09.jpg` — one per photo slide (09 is the couple photo).
  `photos/10.jpg` is not used by any slide.
- `music/01.mp3` … `music/10.mp3` — one per slide.

All paths live in the `SLIDES` manifest at the top of `script.js`. Each entry is:

```js
{ img, tag, poem[], song, songTitle, songStart }
```

- `songStart: null` starts the song at 45% of its length (the chorus).
- `songStart: 62` starts at exactly 62 seconds.
- `song: null` keeps the previous slide's song (used by the numbers slide).

The couple photo (`photos/09.jpg`) plays **Love Me Jeje by Tems** (`music/09.mp3`).

If a photo or a song is missing, the browser console logs the exact path and the
slide shows a "Missing photo" placeholder.

## Downloads

Each slide has two buttons:

- **Download** — records a 12 second 1080x1920 video of the slide with its song.
  The file is `.mp4` where the browser can record it (Chrome, Safari), otherwise
  `.webm` (Firefox).
- **Save picture** — a PNG of the slide, no audio.

The finale also has **Download all**, which exports the slides one after another
(about 12 seconds each). Chrome may ask you to allow more than one download.

Notes:

- On iOS, MediaRecorder needs Safari 17+ and the page must be served over http(s).
- If the browser cannot record video at all, the button says "Not supported". The
  PNG export still works.
- The video is a real recording, not an ffmpeg render: no external library is used.
