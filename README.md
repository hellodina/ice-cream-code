# Ice Cream Code: The Frozen Kingdom

**[Play it here →](https://hellodina.github.io/ice-cream-code/)** It runs in any browser, on phones too.

Sorcerer Frostbyte froze every scoop of ice cream in the kingdom of Confectionaria. You're an apprentice at the Ice Cream Academy, and the only magic that still works is code.

The Frozen Kingdom is a browser game that teaches the basics of programming to middle and high school students. Players snap together blocks to build a spell, then watch their apprentice carry it out one step at a time. Every block is real JavaScript, and a panel beside the blocks shows the code they just wrote.

## Why this exists

67% of new STEM jobs are in computing, and only about half of U.S. high schools offer a computer science course. Teenagers already spend hours on their phones and on games, so this project meets them there, with a game that's fun first and educational second.

The idea started in Georgia Tech's Female Founders program in spring 2024. This repo is the first playable prototype.

## The regions

Each region teaches one concept. A local character explains it, and the puzzle can't be solved without it.

| Region | Concept | The puzzle |
|---|---|---|
| The Ice Cream Academy | Sequence | Walk to the sundae stand. Steps run in order, exactly. |
| Gumdrop Forest | Variables | The gnome's toll is exactly 2 berries and 1 sugar crystal. Live counters show the `berries` and `sugar` totals as you collect them. |
| Licorice Caves | Loops | Five mint leaves on a staircase, and only 6 blocks of space. You have to use `repeat`. |
| Peppermint Peaks | If / else | The ice moves every run, and your spell has to clear 3 mountains in a row. Look before every step. |
| Frostbyte's Spire | Functions | Write `thaw()` once and call it wherever you find frozen scoops. Thaw all 6 to make the antidote. |

## Play it

Play the live version at **https://hellodina.github.io/ice-cream-code/**, or open `index.html` in any modern browser. There's nothing to install and no build step. It works on phones, tablets and laptops.

To run it from a local server instead:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## How it's built

The whole game is one HTML file with plain CSS and JavaScript. Nothing else is needed.

- **Levels** live in the `LEVELS` array. Each one has a text map, the blocks players can use, a block limit, and a `check` function that decides when the level is won.
- **Maps** are drawn with characters: `S` start, `G` goal, `#` wall, `B` berry, `C` sugar crystal, `M` mint, `I` ice, `F` frozen scoop.
- **Spells** are stored as a tree of blocks. A generator function walks the tree one action at a time, so the game can animate each step and highlight the block that's running.
- **Progress** is saved in the browser's `localStorage`. All regions are open from the start, so a teacher can jump straight to any concept.

## What's next

- More levels per region, so each concept gets practice before the next one
- A teacher view with hints, solutions and discussion questions
- Sound, character art and a real antidote-brewing finale
- Testing it with students and teachers, then fixing whatever confuses them
