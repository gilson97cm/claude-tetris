# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Classic Tetris in vanilla JS + Canvas 2D. No dependencies, `package.json`, build step, linter or tests. README, UI text and overlay messages are in Spanish.

## Running

Open `index.html` directly (`start index.html` on Windows), or serve the folder statically:

```bash
npx serve .
python -m http.server 8000
```

Verify changes by playing in the browser.

## Architecture

All game logic is in `game.js`, a classic script (not a module) loaded at the end of `<body>`, after the skins in `skins/*.js`. It grabs DOM elements by id at load and calls `init()` immediately, so ids in `index.html` must match.

- **State**: module-level `let` variables (`board`, `current`, `next`, `score`, `paused`, ...), all reset in `init()`, which is also the restart handler. New state must be reset there too.
- **Color index is the shared key**: `PIECES[type]` matrices hold the piece's type number (1–17) in filled cells, `merge()` copies it into `board`, and `drawBlock()` looks it up in the active skin's `colors` (`COLORS` is the retro skin's list). `0` is empty; index 0 of `PIECES` and of every color list is `null`. `COLORS` has two extra entries, `WILDCARD` (18) and `GARBAGE` (19), board cells with no piece. A new piece needs matching entries in `PIECES`, `COLORS` and the `colors` of every other skin, plus its type in the lists `randomType()` picks from (`STANDARD_TYPES`, `PENTOMINO_TYPES`, `HOLLOW_TYPE`, `POWER_TYPES`).
- **Queued pieces**: the 1×1 (`SINGLE_TYPE`, after clearing 4+ lines) and power pieces (`POWER_TYPES`, every `LINES_PER_POWER` lines) never come from `randomType()`. `clearLines()` pushes them to `pendingTypes`, and `spawn()` takes `next` from there first.
- **Powers**: `lockPiece()` calls `applyPower()` instead of `merge()` for power pieces, so they never enter `board`. `isComplete()` lets a row with a wildcard clear with one gap. `freezeLeft` (ms) stops gravity in `loop()`.
- **Scoring**: `clearLines(tSpin)` calls `scoreTurn()` before updating `level`, for every lock (it also resets `combo`). T-spin must be detected (`isTSpin()`) before `merge()`; any code that moves `current` must set `lastMoveRotated = false`.
- **Effects**: `celebrate()` sets `effect` (flash and popup, drawn by `drawEffect()`, aged in `loop()`), shakes the canvas and plays Web Audio notes. `muted`, `audio`, `mode` and `skin` intentionally survive `init()`.
- **Modes**: `MODES` declares classic and the challenges as data (`lines`, `timeMs`, `garbageMs`, `prefilled`, `invisible`, `reverseFromLevel`); the mode buttons are built from it. `mode` survives `init()`, so restart replays the same challenge. Wins go through `winChallenge()`: line goals are checked in `lockPiece()`, time in `loop()`. Garbage can push `current` above row 0, so `lockPiece()` checks `isAboveTop()` first.
- **Skins**: each `skins/<id>.js` registers `window.SKINS.<id>` = `{ name, colors, grid, icon, css, drawBlock(context, px, py, size, color, colorIndex) }`; `retro` is built into `game.js`. Optional `flash` (cleared rows) and `freeze` (timer and border) replace the default colors, needed on a light board. `css` holds values for the variables in `:root` of `style.css`. The global `drawBlock()` sets `globalAlpha` before the skin's and draws icons after it; a skin leaves no context state behind. Skin files must not declare top-level names (they share the global scope with `game.js`). A new skin also needs its `<script>` in `index.html` and its id in `SKIN_IDS`, which drops skins that didn't load. `applySkin()` calls `setSkin()` (CSS variables, active button), redraws both canvases and saves the id in localStorage (`tetris-skin`); it never touches game state.
- **Movement**: every move or rotation is tested with `collide(shape, x, y)` before mutating `current`. `tryRotate()` tries horizontal kicks 0, ±1, ±2 (not SRS).
- **Locking**: gravity (`loop`), `softDrop()` and `hardDrop()` all end in `lockPiece()` → `merge()` (or `applyPower()`) → `clearLines()` → `spawn()`. `spawn()` calls `endGame()` if the new piece collides.
- **Rendering**: `loop()` redraws the whole board each `requestAnimationFrame`. The next-piece canvas and HUD are not part of it: they update only through `drawNext()` (from `spawn()` and `applySkin()`) and `updateHUD()`.
- **Overlay**: one `#overlay` element serves pause, game over and challenge won. Open it with `showOverlay()`.

## Gotchas

- Changing `COLS`, `ROWS` or `BLOCK` requires updating `width`/`height` of `<canvas id="board">` in `index.html` (`COLS × BLOCK` by `ROWS × BLOCK`), and the `.overlay` width and height in `style.css`.
- The initial `level` and `dropInterval` are set in `init()`, while the speed formula is in `clearLines()`; keep them consistent.
- `loop()` always requests another frame at its end, so `cancelAnimationFrame(animId)` called from within it (e.g. gravity lock → `endGame()`) does not stop the loop.
