# Retro Music Player

A silent music player interface built with plain HTML, CSS and JavaScript, based on the Figma frame "radio" (399 × 296).

## Run it
Browsers only let the audio visualizer read sound when the page is served from a web address, not opened as a file.
1. Open a terminal in this folder.
2. Run `python3 -m http.server 8000` (or `npx serve`).
3. Open http://localhost:8000 and press the big round Play button.

If you double-click `index.html` instead, the player still runs, but the waveform visualizer stays at its quiet resting line (browser security rule for `file://`). VS Code's "Live Server" extension also works.

## Change songs or artwork
Open `script.js` and edit the `PLAYLIST` list at the top. Each entry has a title, artist, audio file and cover image:
`{ title: "My Song", artist: "Me", src: "assets/audio/my-song.mp3", art: "assets/art/my-cover.png" }`
Drop your files into `assets/audio/` and `assets/art/` (square images, 192 px or larger). Keep six entries (or any number — the list loops).

## Change colours, sizes, shadows
Open `style.css`. Colours and radii are at the top under `:root`. All sizes use `--u` ("one Figma pixel"), so the player resizes without `transform: scale()`.

## Files
- `index.html` structure and icons · `style.css` look · `script.js` behaviour
- `assets/audio/` six original ambient tracks generated for this project (free to use)
- `assets/art/` six generated cover images

## Notes
- The player makes no sound. The tracks only drive the timer and the waveform.
- The Power button intentionally does nothing.
- Font: Inter loads from Google Fonts (needs internet); a system font is used offline.
