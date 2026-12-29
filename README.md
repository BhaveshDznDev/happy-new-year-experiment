# Happy New Year experiment

New York in sand and code. A terminal types a small program. You press Execute, its letters fall and turn to sand, and the sand builds the Brooklyn Bridge and Lower Manhattan. Then the river, which is made of the page's own source code, launches fireworks.

<img src="docs/cover.jpg" width="480" alt="The Brooklyn Bridge and Lower Manhattan drawn in glowing characters of code, with fireworks and the words Happy New Year 2027">

![Four moments: the code in the terminal, its letters falling, sand building the bridge, and fireworks over the city](docs/steps.jpg)

## Run it

It is plain HTML and JavaScript. There is nothing to install or build.

```bash
python3 -m http.server 4127
```

Open http://localhost:4127, wait for the code to finish, then press **Execute** or Enter.

- Move the pointer over the city to scatter the sand.
- Click the sky to launch a firework.
- The terminal works: try `ls` or `whoami`.

## How it works

**The code on screen is real.** The terminal shows `newYear()` from [`film.js`](film.js), and that function really runs. It names what to build, the countdown and the greeting.

**Letters become sand.** Each letter falls as one piece, then breaks into grains where it lands. There are 150,000 grains, plus tens of thousands of small characters, all moved on the graphics card with WebGL2. No libraries.

**The city is a 3D model made of text.** The bridge and towers are described in metres. Their walls are covered with this project's source code in syntax colours, and grains of sand fill in between.

**Every firework is a line of code.** A line such as `fire('peony', 540, 330, 350, 'gold', 12.7)` lights up on the river, its rocket leaves from there, and the sparks are the characters of that line.

**The sound is code too.** [`sound.js`](sound.js) makes every note, burst and key press with the Web Audio API. There are no recordings. The tune is "Auld Lang Syne".

## The film

The LinkedIn video is not a screen recording. [`video/reel.js`](video/reel.js) puts a virtual camera in the same scene, and [`video/render.mjs`](video/render.mjs) saves it frame by frame. Each of the 2,100 frames blends six moments in time, which gives real motion blur.

```bash
npm install
npm run film
```

This needs Google Chrome, Python 3 and ffmpeg. The path to Chrome is set for a Mac; set `CHROME` to use another one.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page, the terminal and its styles |
| `film.js` | The city, the sand, the fireworks and the terminal's behaviour |
| `sound.js` | The score and sound effects |
| `video/reel.js` | The film's camera, timing and typing |
| `video/build.py` | Makes the film's copy of the page, with its own mix and keyboard sound |
| `video/render.mjs` | Renders the film |

## Credits

Designed and directed by Bhavesh. Built with [Claude Code](https://claude.com/claude-code).

Fonts: [DM Sans](https://github.com/googlefonts/dm-fonts) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), both under the [SIL Open Font License 1.1](fonts/OFL.txt).
