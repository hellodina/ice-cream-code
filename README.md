# Ice Cream Code: The Frozen Kingdom

**[Play it here →](https://hellodina.github.io/ice-cream-code/)** It runs in any browser, on phones too.

Sorcerer Frostbyte froze every scoop of ice cream in the kingdom of Confectionaria. You're an apprentice at the Ice Cream Academy, and the only magic that still works is code.

The Frozen Kingdom is a 3D browser game that teaches the basics of programming to middle and high school students. Players snap icon blocks together into a spell, press ▶, and watch a little waffle-cone apprentice hop across a candy diorama doing exactly what they wrote. Tap `</>` and the same spell shows up as real JavaScript.

It's built to need almost no reading. Goals are pictures, errors are icons, and the characters do the explaining.

## Why this exists

67% of new STEM jobs are in computing, and only about half of U.S. high schools offer a computer science course. Teenagers already spend hours on their phones and on games, so this project meets them there, with a game that's fun first and educational second.

The idea started in Georgia Tech's Female Founders program in spring 2024.

## The regions

| Region | Concept | The puzzle |
|---|---|---|
| Ice Cream Academy | Sequence | Hop to the sundae. Steps run in order, exactly. |
| Gumdrop Forest | Variables | The gnome's toll is exactly 🍓2 💎1. Live counters track `berries` and `sugar`. |
| Licorice Caves | Loops | Five mint leaves on a staircase and only 6 blocks, so you need 🔁. |
| Peppermint Peaks | If / else | The ice moves every run, and one spell has to clear 3 mountains. Look before you step. |
| Frostbyte's Spire | Functions | Write 🪄 `thaw()` once and use it at every pair of frozen scoops. |

## Make the artwork with Gemini

The game looks complete with its built-in 3D models. Gemini adds painted Wimmelbild-style backdrops, a title screen, a victory scene and six character portraits.

1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env` and paste your key into it. (`.env` is git-ignored, so the key never gets committed.)
3. Run:

```bash
node tools/gen-art.mjs
```

Images land in `assets/`. Reload the game and they appear. Other options:

```bash
node tools/gen-art.mjs --list
```

```bash
node tools/gen-art.mjs --only bg-forest,char-gnome --force
```

```bash
node tools/gen-art.mjs --model gemini-3-pro-image
```

Every prompt lives in [`art/prompts.json`](art/prompts.json), so you can change the look without touching code. Characters are drawn on flat green, and the game keys the green out when it loads them. The script needs Node 18 or newer and nothing else.

## Build it in Google AI Studio instead

[`AI_STUDIO_PROMPT.md`](AI_STUDIO_PROMPT.md) is a full prompt for AI Studio's Build mode that describes this exact game, so you can remix it there.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly from disk won't load the art, because browsers block local image files.)

## How it's built

- **One page**: `index.html` with [three.js](https://threejs.org) loaded from a CDN. No build step.
- **Levels** live in the `LEVELS` array: a text map, the allowed blocks, a block budget and a `check` function. Map characters: `S` start, `G` goal, `#` prop, `B` berry, `C` sugar crystal, `M` mint, `I` ice, `F` frozen scoop.
- **Spells** are a tree of blocks. A generator walks the tree one action at a time, and each action gets its own animation.
- **3D**: every prop (towers, lollipop trees, licorice, peppermint mountains, crystals, ice) is built from simple shapes in code, so nothing breaks if the art is missing.
- **Progress and mute** are saved in `localStorage`. All regions are open from the start so teachers can jump to any concept.
- **[`classic/`](classic/)** keeps the first 2D prototype.

## What's next

- More levels per region, so each concept gets practice before the next one
- A teacher view with solutions and discussion questions
- Testing it with students, then fixing whatever confuses them
