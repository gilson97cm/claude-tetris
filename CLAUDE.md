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

All logic is in `game.js`, a classic script (not a module) loaded at the end of `<body>`. It grabs DOM elements by id at load and calls `init()` immediately, so ids in `index.html` must match.

- **State**: module-level `let` variables (`board`, `current`, `next`, `score`, `paused`, ...), all reset in `init()`, which is also the restart handler. New state must be reset there too.
- **Color index is the shared key**: `PIECES[type]` matrices hold the piece's type number (1–7) in filled cells, `merge()` copies it into `board`, and `drawBlock()` looks it up in `COLORS`. `0` is empty; index 0 of both arrays is `null`. A new piece needs matching entries in both arrays, plus the hardcoded `7` in `randomPiece()`.
- **Movement**: every move or rotation is tested with `collide(shape, x, y)` before mutating `current`. `tryRotate()` tries horizontal kicks 0, ±1, ±2 (not SRS).
- **Locking**: gravity (`loop`), `softDrop()` and `hardDrop()` all end in `lockPiece()` → `merge()` → `clearLines()` → `spawn()`. `spawn()` calls `endGame()` if the new piece collides.
- **Rendering**: `loop()` redraws the whole board each `requestAnimationFrame`. The next-piece canvas and HUD are not part of it: they update only through `drawNext()` (from `spawn()`) and `updateHUD()`.
- **Overlay**: one `#overlay` element serves both pause and game over, toggled with the `hidden` class.

## Gotchas

- Changing `COLS`, `ROWS` or `BLOCK` requires updating `width`/`height` of `<canvas id="board">` in `index.html` (`COLS × BLOCK` by `ROWS × BLOCK`).
- The initial `level` and `dropInterval` are set in `init()`, while the speed formula is in `clearLines()`; keep them consistent.
- `loop()` always requests another frame at its end, so `cancelAnimationFrame(animId)` called from within it (e.g. gravity lock → `endGame()`) does not stop the loop.
