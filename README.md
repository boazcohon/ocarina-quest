# Ocarina Quest

A learn-to-play course for the twelve-hole Alto C ocarina. Thirteen short lessons teach holding, breathing, fingering and reading sheet music. Finishing lessons unlocks six melodies from The Legend of Zelda: Ocarina of Time, each in a short and a full version.

It is a plain web page: no build step, nothing to install.

## Run it on your computer

Open `index.html` in a browser. It needs an internet connection the first time, to load the fonts and the sheet-music drawing library.

For listening mode (the microphone hears which note you play) the page has to be served, not just opened as a file. In a terminal, from this folder:

```
python3 -m http.server 8000
```

Then go to `http://localhost:8000`.

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `ocarina-quest`). It must be public for a free account.
2. Upload everything in this folder: `index.html`, `styles.css`, the `js` folder and this file. Leave out the `.claude` folder, the `tools` folder and `CLAUDE.md` (used while building; the page does not need them), and `.playwright-mcp` if it is there.
3. In the repository, open **Settings**, then **Pages**. Under **Build and deployment**, choose **Deploy from a branch**, pick the `main` branch and the `/ (root)` folder, and save.
4. After a minute or two the site is live at `https://<your-username>.github.io/ocarina-quest/`.

On the website version, the **Listening** button appears in every lesson and song. The first time, the browser asks for permission to use the microphone. Nothing is recorded or sent anywhere; the sound is analysed inside the page.

## What is in each file

| File | What it holds |
|---|---|
| `index.html` | The page |
| `styles.css` | The look |
| `js/fingering.js` | Fingering for every note and the ocarina drawing |
| `js/art.js` | The drawings: quest map, song pictures, song seals and the hands picture (all original, drawn in code) |
| `js/songs.js` | The six songs, short and full |
| `js/lessons.js` | The lessons: order, words, what unlocks what |
| `js/audio.js` | The ocarina-like sound |
| `js/pitch.js` | Listening mode |
| `js/staff.js` | Sheet-music drawing |
| `js/app.js` | Screens, progress and settings |

To change a song or add one, edit `js/songs.js`. Each bar is a line of notes such as `"D5/8 B4/8 A4/h"` (pitch, then length: `w` whole, `h` half, `q` quarter, `8` eighth, a dot adds half again, `r` is a rest).

## Notes on the music

- Music is written the usual ocarina way, one octave lower than it sounds. The lowest note is written as the A below middle C.
- The short melodies follow the official ocarina scores Nintendo published in November 2026.
- The full versions are our own transcriptions. Zelda's Lullaby is moved lower so it fits a twelve-hole ocarina, and the ending of the Sun's Song is our own arrangement. The songbook says so on each of those pages.
- Fingerings use the standard Asian system for a twelve-hole Alto C ocarina.

## Credits

Sheet music is drawn with [VexFlow](https://github.com/0xfe/vexflow) (MIT licence). Fonts are Almendra and Alegreya Sans from Google Fonts.

This is a fan-made practice tool. The Legend of Zelda and its music belong to Nintendo.
