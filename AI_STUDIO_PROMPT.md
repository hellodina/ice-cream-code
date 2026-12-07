# Google AI Studio prompt

Paste everything below the line into **Google AI Studio → Build** to have Gemini build (or remix) The Frozen Kingdom there. It describes the same game this repo ships, so you can compare the two or keep iterating in AI Studio.

---

Build a delightful, playable browser game called **Ice Cream Code: The Frozen Kingdom**. It teaches kids aged 11–16 the basics of programming. Use **HTML + three.js** (one page, no backend). It must work on phones, tablets and laptops with touch and mouse.

## Feel
- Warm, magical, funny and cozy, like a Wimmelbild picture book (a busy hidden-object illustration packed with tiny characters and side stories) brought to life as a 3D toy diorama.
- Candy pastel palette: strawberry pink, mint, vanilla cream, waffle-cone gold, blueberry, with a little icy frost blue.
- **As little text as possible.** Use icons, characters, animation, sound and color to explain things. No paragraphs. Short labels only where there's no other way.
- Everything should bounce, pop, wobble and sparkle. Soft shadows, rounded shapes, chunky toy-like geometry.

## Story (shown with pictures, not words)
Sorcerer Frostbyte froze every scoop of ice cream in the kingdom of Confectionaria. You play a small apprentice whose body is a waffle cone and whose head is a pink scoop with a cherry on top. You cross five regions and thaw Frostbyte's spire.

## Screens
1. **Title splash**: big painted illustration of the kingdom, the logo, one big round ▶ button.
2. **Kingdom map**: a 3D island shaped like a frosted cake floating on a pink milk sea, with a sprinkle path linking five landmarks (waffle-cone academy towers, a gumdrop forest, a licorice cave dome, red-and-white peppermint mountains and a tall purple crystal spire). Snowflakes drift over it and thin out as regions are cleared. Tapping a landmark flies you into that level. Cleared regions get a ★.
3. **Level**: a 3D cake-layer diorama board seen at about 50°, over a painted region backdrop. Top bar: map button, a goal bubble (character portrait + goal icons with live counters), hint 💡, a `</>` button that shows the spell as real JavaScript, and mute. Bottom tray: block palette, the spell being built, a giant round ▶ Run button, reset, speed (🐢/🐇) and clear.
4. **Win card**: character portrait, ⭐⭐⭐, the concept as a code chip, and a ▶ to continue.
5. **Victory**: painted celebration, 🍦×5, chips for `step()`, `let`, `for`, `if / else`, `function`.

## How a spell works
- Blocks are icon chips: ⬆ move, ↰ turn left, ↱ turn right, 🧺 pick up, 🔥 melt the ice in front, 🔁 repeat (a container with a − n + stepper), 🧊? if-ice-ahead (a container with a ✔ row and a ✖ row), 🪄 cast thaw() (calls the player's own function).
- Tap a block to add it. Tap any dashed + slot to choose where new blocks go (inside a repeat, the ✔ or ✖ row, or the 🪄 function lane). Each block has a small ✕ to remove it.
- Each level has a block budget, shown as a row of dots.
- ▶ runs the spell one block at a time. The running block bounces and glows while the apprentice hops, turns, picks things up with a sparkle burst, or melts ice with a puff of warm particles. Errors are a bonk animation + an icon toast (💥 wall, 🧊 ice, 🧺 nothing here).
- `</>` shows the exact JavaScript equivalent (`for (let i = 0; i < 5; i++) { … }`, `if (iceAhead()) { melt(); } else { move(); }`, `function thaw() { … }`), including live `let` variables.

## Levels (maps: `S` start, `G` goal, `#` wall/prop, `B` berry, `C` sugar crystal, `M` mint, `I` ice block, `F` scoop frozen in ice)
1. **Ice Cream Academy** (sequence). Teacher: Head Scooper Vanilla. Map `S..##` / `##.##` / `##..G`, start facing right. Reach the sundae. Budget 12. Blocks: move, turns.
2. **Gumdrop Forest** (variables). The Gumdrop Gnome wants a toll of exactly 🍓2 💎1. Map `SBCB.` / `####.` / `GCB..`, facing right. Walking over things doesn't collect them, only 🧺 does. Live counters `let berries`, `let sugar`. Budget 18. Adds pick.
3. **Licorice Caves** (loops). Echo the Licorice Bat. A staircase: `S.####` / `#M.###` / `##M.##` / `###M.#` / `####M.` / `#####M`, facing right. Collect all 5 mint with only 6 blocks, so you must use 🔁. Adds repeat.
4. **Peppermint Peaks** (if/else). Pep the Yeti. A corridor `S......G` between walls, with 2–3 ice blocks in random spots that change every run. The same spell must clear 3 mountains in a row (show 3 pips). Budget 5. Adds melt and 🧊?.
5. **Frostbyte's Spire** (functions). Sorcerer Frostbyte (grumpy, silly, never scary). Map rows top to bottom: `#G#`, `F.F`, `#.#`, `F.F`, `#.#`, `#.#`, `F.F`, `#.#`, `#S#`, start facing up. Thaw all 6 scoops, then reach him. Main budget 12, 🪄 function budget 7. Adds 🪄.

## Art with Gemini
Use Gemini image generation for: a title panorama, one backdrop per region (keep the bottom third calm so the 3D board stays readable), a victory scene, and six character portraits (apprentice, Vanilla, gnome, bat, yeti, Frostbyte) drawn on a flat pure-green background so the game can key the green out. Style for every image: Wimmelbild children's picture-book illustration, hand-painted gouache and colored pencil, soft rounded shapes, cozy warm light, candy pastels, funny and gentle, **no text or letters anywhere**. If an image fails to load, the game must still look complete using its 3D models and emoji.

## Extras
- Tiny WebAudio sound effects (step, turn, pick arpeggio, melt whoosh, bonk, win fanfare), started on first tap, with a mute button.
- Remember cleared regions and mute in localStorage.
- Respect `prefers-reduced-motion`.
- Every region is open from the start so teachers can jump to any concept.
