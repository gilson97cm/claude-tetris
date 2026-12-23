'use strict';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

// colors of the retro skin; the other skins bring their own list, same indexes
const COLORS = [
  null,
  '#4dd0e1', // I - cyan
  '#ffd54f', // O - yellow
  '#ba68c8', // T - purple
  '#81c784', // S - green
  '#e57373', // Z - red
  '#7986cb', // J - indigo
  '#ffb74d', // L - orange
  '#f06292', // + - pink
  '#a1887f', // U - brown
  '#2e9e8f', // Y - teal
  '#ffffff', // single - white
  '#90a4ae', // hollow - grey
  '#5c5c7a', // bomb
  '#5c5c7a', // bolt
  '#5c5c7a', // dye
  '#5c5c7a', // gravity
  '#5c5c7a', // freeze
  '#e040fb', // wildcard - magenta (board cell only, not a piece)
  '#616161', // garbage and pre-placed blocks (board cell only)
];

const PIECES = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // I
  [[2,2],[2,2]],                               // O
  [[0,3,0],[3,3,3],[0,0,0]],                  // T
  [[0,4,4],[4,4,0],[0,0,0]],                  // S
  [[5,5,0],[0,5,5],[0,0,0]],                  // Z
  [[6,0,0],[6,6,6],[0,0,0]],                  // J
  [[0,0,7],[7,7,7],[0,0,0]],                  // L
  [[0,8,0],[8,8,8],[0,8,0]],                  // +
  [[9,0,9],[9,9,9],[0,0,0]],                  // U
  [[0,10,0,0],[10,10,10,10],[0,0,0,0],[0,0,0,0]], // Y
  [[11]],                                      // single (Tetris reward only)
  [[12,12,12],[12,0,12],[12,12,12]],          // hollow 3x3
  [[13]],                                      // bomb
  [[14]],                                      // bolt
  [[15]],                                      // dye
  [[16]],                                      // gravity
  [[17]],                                      // freeze
];

const T_TYPE = 3;
const STANDARD_TYPES = [1, 2, 3, 4, 5, 6, 7];
const PENTOMINO_TYPES = [8, 9, 10];
const SINGLE_TYPE = 11;
const HOLLOW_TYPE = 12;
const BOMB = 13;
const BOLT = 14;
const DYE = 15;
const GRAVITY = 16;
const FREEZE = 17;
const WILDCARD = 18;
const GARBAGE = 19;
const POWER_TYPES = [BOMB, BOLT, DYE, GRAVITY, FREEZE];

const ICONS = {
  [BOMB]: '💣',
  [BOLT]: '⚡',
  [DYE]: '🎨',
  [GRAVITY]: '🧲',
  [FREEZE]: '❄️',
  [WILDCARD]: '★',
};

const PENTOMINO_CHANCE = 0.12;
const HOLLOW_CHANCE = 0.03;
const LINES_PER_POWER = 5;
const FREEZE_MS = 5000;

const LINE_SCORES = [0, 100, 300, 500, 800];
const TSPIN_SCORES = [400, 800, 1200, 1600];
const PERFECT_SCORES = [0, 800, 1200, 1800, 2000];
const B2B_MULTIPLIER = 1.5;

const TSPIN_NAMES = ['T-SPIN', 'T-SPIN SIMPLE', 'T-SPIN DOBLE', 'T-SPIN TRIPLE'];
const POPUP_MS = 1200;
const FLASH_MS = 250;

// lines: goal to win. timeMs: time limit, or time to survive if there is no line goal
const MODES = [
  { name: 'Clásico', goal: 'Sin objetivo: aguanta todo lo que puedas' },
  { name: '1. Contrarreloj', goal: 'Limpia 40 líneas en 2 minutos', lines: 40, timeMs: 120000 },
  { name: '2. Basura', goal: 'Sobrevive 2 minutos: sube basura cada 10 s', timeMs: 120000, garbageMs: 10000 },
  { name: '3. Bloques fijos', goal: 'Limpia 20 líneas con bloques pre-colocados', lines: 20, prefilled: true },
  { name: '4. Invisible', goal: 'Limpia 15 líneas: las piezas fijadas no se ven', lines: 15, invisible: true },
  { name: '5. Rotación inversa', goal: 'Limpia 40 líneas: el giro se invierte desde el nivel 3', lines: 40, reverseFromLevel: 3 },
];

// skins/*.js register here too, before this script runs
(window.SKINS ??= {}).retro = {
  name: 'Retro',
  colors: COLORS,
  grid: '#22222e',
  icon: '#fff',
  css: {},
  drawBlock(context, px, py, size, color) {
    context.fillStyle = color;
    context.fillRect(px + 1, py + 1, size - 2, size - 2);
    // highlight
    context.fillStyle = 'rgba(255,255,255,0.12)';
    context.fillRect(px + 1, py + 1, size - 2, 4);
  },
};

// only the skins whose file loaded
const SKIN_IDS = ['retro', 'neon', 'pastel', 'pixel'].filter(id => window.SKINS[id]);
const SKIN_KEY = 'tetris-skin';

const PREFILLED_ROWS = [
  '#...##...#',
  '..#....#..',
  '##..##..##',
  '.#.#..#.#.',
  '#..####..#',
  '##.#..#.##',
];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const comboEl = document.getElementById('combo');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const restartBtn = document.getElementById('restart-btn');
const nextBtn = document.getElementById('next-btn');
const modeList = document.getElementById('mode-list');
const skinList = document.getElementById('skin-list');
const goalEl = document.getElementById('goal');
const progressEl = document.getElementById('progress');

let board, current, next, score, lines, level, paused, gameOver, lastTime, dropAccum, dropInterval, animId, pendingTypes, freezeLeft, combo, b2b, lastMoveRotated, effect, elapsed, garbageAccum;

// user choices and browser resource: not reset by init()
let mode = MODES[0];
let skin = window.SKINS.retro;
let muted = false;
let audio = null;

function createBoard() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function randomType() {
  const roll = Math.random();
  if (roll < HOLLOW_CHANCE) return HOLLOW_TYPE;
  const types = roll < HOLLOW_CHANCE + PENTOMINO_CHANCE ? PENTOMINO_TYPES : STANDARD_TYPES;
  return types[Math.floor(Math.random() * types.length)];
}

function createPiece(type) {
  const shape = PIECES[type].map(row => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function collide(shape, ox, oy) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotateCW(shape) {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function rotationReversed() {
  return level >= (mode.reverseFromLevel ?? Infinity);
}

function tryRotate() {
  let rotated = rotateCW(current.shape);
  if (rotationReversed()) rotated = rotateCW(rotateCW(rotated));
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      lastMoveRotated = true;
      return;
    }
  }
}

// 3-corner rule: T locked right after rotating, with 3+ corners of its box blocked
function isTSpin() {
  if (current.type !== T_TYPE || !lastMoveRotated) return false;
  let blocked = 0;
  for (const [dx, dy] of [[0, 0], [2, 0], [0, 2], [2, 2]])
    if (collide([[1]], current.x + dx, current.y + dy)) blocked++;
  return blocked >= 3;
}

function prefillBoard() {
  PREFILLED_ROWS.forEach((row, i) => {
    board[ROWS - PREFILLED_ROWS.length + i] = [...row].map(ch => (ch === '#' ? GARBAGE : 0));
  });
}

function addGarbage() {
  if (board[0].some(Boolean)) { endGame(); return; }
  const row = new Array(COLS).fill(GARBAGE);
  row[Math.floor(Math.random() * COLS)] = 0;
  board.shift();
  board.push(row);
  // may leave the piece partly above the board: lockPiece() handles it
  if (collide(current.shape, current.x, current.y)) current.y--;
}

function isAboveTop() {
  return current.shape.some((row, r) => current.y + r < 0 && row.some(Boolean));
}

function merge() {
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        board[current.y + r][current.x + c] = current.shape[r][c];
}

function applyPower(type, x, y) {
  switch (type) {
    case BOMB:
      for (let r = Math.max(0, y - 1); r <= Math.min(ROWS - 1, y + 1); r++)
        for (let c = Math.max(0, x - 1); c <= Math.min(COLS - 1, x + 1); c++)
          board[r][c] = 0;
      break;
    case BOLT:
      for (const row of board) row[x] = 0;
      board.splice(y, 1);
      board.unshift(new Array(COLS).fill(0));
      break;
    case DYE: {
      const target = dyeTarget(x, y);
      board = board.map(row => row.map(v => (v && v === target ? WILDCARD : v)));
      break;
    }
    case GRAVITY:
      for (let c = 0; c < COLS; c++) {
        const blocks = board.map(row => row[c]).filter(Boolean);
        for (let r = 0; r < ROWS; r++)
          board[r][c] = blocks[r - (ROWS - blocks.length)] || 0;
      }
      break;
    case FREEZE:
      freezeLeft = FREEZE_MS;
      break;
  }
}

// color of the block the dye lands on, or the most common one on the board
function dyeTarget(x, y) {
  const below = y + 1 < ROWS ? board[y + 1][x] : 0;
  if (below && below !== WILDCARD) return below;
  const counts = {};
  for (const v of board.flat())
    if (v && v !== WILDCARD) counts[v] = (counts[v] || 0) + 1;
  const colors = Object.keys(counts).map(Number);
  return colors.length ? colors.reduce((a, b) => (counts[b] > counts[a] ? b : a)) : 0;
}

// a row with at least one wildcard is complete even with one gap
function isComplete(row) {
  const gaps = row.filter(v => v === 0).length;
  return gaps === 0 || (gaps === 1 && row.includes(WILDCARD));
}

// combo multiplies line points; T-spin without lines and perfect clear are flat bonuses
function scoreTurn(rows, tSpin) {
  const cleared = rows.length;
  const labels = [];
  let points = 0;
  let perfect = false;

  if (cleared) {
    combo++;
    const difficult = tSpin || cleared >= 4;
    const isB2B = difficult && b2b;
    b2b = difficult;
    points = (tSpin ? TSPIN_SCORES[cleared] : LINE_SCORES[Math.min(cleared, 4)]) * combo;
    if (isB2B) points *= B2B_MULTIPLIER;
    if (tSpin) labels.push(TSPIN_NAMES[cleared]);
    else if (cleared >= 4) labels.push('TETRIS');
    if (isB2B) labels.push('BACK-TO-BACK');
    if (combo > 1) labels.push(`COMBO x${combo}`);
    perfect = board.every(row => row.every(v => v === 0));
    if (perfect) {
      points += PERFECT_SCORES[Math.min(cleared, 4)];
      labels.push('PERFECT CLEAR');
    }
  } else {
    // a power piece that clears nothing does not break the combo
    if (!POWER_TYPES.includes(current.type)) combo = 0;
    if (tSpin) {
      points = TSPIN_SCORES[0];
      labels.push(TSPIN_NAMES[0]);
    }
  }

  points *= level;
  score += points;
  if (labels.length) labels.push(`+${points.toLocaleString()}`);
  if (cleared || tSpin) celebrate(rows, labels, tSpin, perfect);
}

function celebrate(rows, labels, tSpin, perfect) {
  effect = { rows, labels, age: 0 };

  if (labels.length) {
    // no end keyframe: it fades to the shadow set by the current skin
    canvas.animate([{ offset: 0, boxShadow: '0 0 60px #e040fb' }], 350);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const d = Math.min(2 + combo, 8);
      canvas.animate({ transform: ['none', `translate(${d}px, ${d}px)`, `translate(-${d}px, 0)`, `translate(${d / 2}px, -${d / 2}px)`, 'none'] }, 350);
    }
  }

  // each combo step raises the pitch two semitones
  const base = 330 * 2 ** (Math.min(Math.max(combo - 1, 0), 12) / 6);
  let steps = [0, 7];
  if (rows.length >= 4) steps = [0, 4, 7, 12];
  if (perfect) steps = [0, 4, 7, 12, 16, 19, 24];
  playNotes(steps.map(s => base * 2 ** (s / 12)), tSpin ? 'square' : 'triangle');
}

function playNotes(freqs, wave) {
  if (!audio || muted) return;
  freqs.forEach((freq, i) => {
    const start = audio.currentTime + i * 0.07;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.1, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}

// browsers only allow audio after a user gesture
function unlockAudio() {
  if (!audio && window.AudioContext) audio = new AudioContext();
  if (audio && audio.state === 'suspended') audio.resume();
}

function clearLines(tSpin) {
  let cleared = 0;
  const rows = []; // indexes before removal, for the flash
  for (let r = ROWS - 1; r >= 0; r--) {
    if (isComplete(board[r])) {
      rows.push(r - cleared);
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(0));
      cleared++;
      r++;
    }
  }
  scoreTurn(rows, tSpin);
  if (cleared) {
    // gravity and dye can clear more than 4 lines at once
    if (cleared >= 4) pendingTypes.push(SINGLE_TYPE);
    if (Math.floor((lines + cleared) / LINES_PER_POWER) > Math.floor(lines / LINES_PER_POWER))
      pendingTypes.push(POWER_TYPES[Math.floor(Math.random() * POWER_TYPES.length)]);
    const wasReversed = rotationReversed();
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 90);
    if (rotationReversed() && !wasReversed) effect.labels.unshift('ROTACIÓN INVERSA');
  }
  updateHUD();
}

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  if (gy !== current.y) lastMoveRotated = false;
  score += (gy - current.y) * 2;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    lastMoveRotated = false;
    score += 1;
    updateHUD();
  } else {
    lockPiece();
  }
}

function lockPiece() {
  if (isAboveTop()) { endGame(); return; }
  const tSpin = isTSpin();
  if (POWER_TYPES.includes(current.type)) applyPower(current.type, current.x, current.y);
  else merge();
  clearLines(tSpin);
  if (mode.lines && lines >= mode.lines) { winChallenge(); return; }
  spawn();
}

function spawn() {
  current = next;
  lastMoveRotated = false;
  next = createPiece(pendingTypes.shift() ?? randomType());
  if (collide(current.shape, current.x, current.y)) {
    endGame();
  }
  drawNext();
}

function updateHUD() {
  scoreEl.textContent = score.toLocaleString();
  linesEl.textContent = lines;
  levelEl.textContent = level;
  comboEl.textContent = `x${Math.max(combo, 1)}`;
  updateProgress();
}

function updateProgress() {
  const parts = [];
  if (mode.lines) parts.push(`${Math.min(lines, mode.lines)}/${mode.lines}`);
  if (mode.timeMs) {
    const secs = Math.ceil(Math.max(0, mode.timeMs - elapsed) / 1000);
    parts.push(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`);
  }
  progressEl.textContent = parts.join(' · ');
}

function drawBlock(context, x, y, colorIndex, size, alpha) {
  if (!colorIndex) return;
  context.globalAlpha = alpha ?? 1;
  skin.drawBlock(context, x * size, y * size, size, skin.colors[colorIndex], colorIndex);
  if (ICONS[colorIndex]) {
    context.fillStyle = skin.icon;
    context.font = `${size * 0.6}px system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(ICONS[colorIndex], (x + 0.5) * size, (y + 0.55) * size);
  }
  context.globalAlpha = 1;
}

function drawGrid() {
  ctx.strokeStyle = skin.grid;
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK, 0);
    ctx.lineTo(c * BLOCK, ROWS * BLOCK);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK);
    ctx.lineTo(COLS * BLOCK, r * BLOCK);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // board (invisible mode reveals it when the game ends)
  if (!mode.invisible || gameOver)
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        drawBlock(ctx, c, r, board[r][c], BLOCK);

  // on game over the new piece overlaps the stack: don't draw it
  if (gameOver) return;

  // ghost
  const gy = ghostY();
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        drawBlock(ctx, current.x + c, gy + r, current.shape[r][c], BLOCK, 0.2);

  // current piece
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      drawBlock(ctx, current.x + c, current.y + r, current.shape[r][c], BLOCK);

  // time left until the next garbage row
  if (mode.garbageMs) {
    ctx.fillStyle = '#e57373';
    ctx.fillRect(0, canvas.height - 4, canvas.width * garbageAccum / mode.garbageMs, 4);
  }

  if (freezeLeft > 0) drawFreeze();
  if (effect) drawEffect();
}

function drawEffect() {
  if (effect.age < FLASH_MS) {
    ctx.globalAlpha = 0.8 * (1 - effect.age / FLASH_MS);
    ctx.fillStyle = skin.flash ?? '#fff';
    for (const r of effect.rows) ctx.fillRect(0, r * BLOCK, canvas.width, BLOCK);
  }
  const t = effect.age / POPUP_MS;
  ctx.globalAlpha = Math.min(1, 2 * (1 - t));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0f0f17';
  effect.labels.forEach((label, i) => {
    const y = canvas.height / 3 + i * 32 - t * 40;
    ctx.fillStyle = i === effect.labels.length - 1 ? '#ffd54f' : '#fff';
    ctx.strokeText(label, canvas.width / 2, y);
    ctx.fillText(label, canvas.width / 2, y);
  });
  ctx.globalAlpha = 1;
}

function drawFreeze() {
  const color = skin.freeze ?? '#4dd0e1';
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
  ctx.fillStyle = color;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(`${ICONS[FREEZE]} ${Math.ceil(freezeLeft / 1000)}s`, canvas.width - 10, 10);
}

function drawNext() {
  const NB = 30;
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  const shape = next.shape;
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      drawBlock(nextCtx, offX + c, offY + r, shape[r][c], NB);
}

function savedSkin() {
  let id = null;
  try { id = localStorage.getItem(SKIN_KEY); } catch {} // storage can be blocked
  return SKIN_IDS.includes(id) ? id : 'retro';
}

function setSkin(id) {
  const style = document.documentElement.style;
  for (const name of Object.keys(skin.css)) style.removeProperty(name);
  skin = window.SKINS[id];
  for (const [name, value] of Object.entries(skin.css)) style.setProperty(name, value);
  skinButtons.forEach((btn, i) => btn.classList.toggle('active', SKIN_IDS[i] === id));
}

function applySkin(id) {
  setSkin(id);
  // no loop runs while paused or after the game ends
  draw();
  drawNext();
  try { localStorage.setItem(SKIN_KEY, id); } catch {}
}

function showOverlay(title, text, won = false) {
  overlayTitle.textContent = title;
  overlayTitle.classList.toggle('won', won);
  overlayScore.textContent = text;
  nextBtn.hidden = !won || mode === MODES[MODES.length - 1];
  overlay.classList.remove('hidden');
}

function winChallenge() {
  endGame('¡DESAFÍO SUPERADO!', true);
  playNotes([440, 554, 659, 880, 1109, 1319], 'triangle');
}

function startMode(newMode) {
  mode = newMode;
  init();
}

function endGame(title = 'GAME OVER', won = false) {
  gameOver = true;
  cancelAnimationFrame(animId);
  draw();
  showOverlay(title, `Puntuación: ${score.toLocaleString()}`, won);
}

function togglePause() {
  if (gameOver) return;
  paused = !paused;
  if (!paused) {
    overlay.classList.add('hidden');
    lastTime = performance.now();
    loop(lastTime);
  } else {
    cancelAnimationFrame(animId);
    showOverlay('PAUSA', '');
  }
}

function loop(ts) {
  // capped so a background tab doesn't use up the challenge clock in one frame
  const dt = Math.min(Math.max(ts - lastTime, 0), 250);
  lastTime = ts;
  if (effect && (effect.age += dt) >= POPUP_MS) effect = null;
  elapsed += dt;
  updateProgress();
  if (mode.timeMs && elapsed >= mode.timeMs) {
    if (mode.lines) endGame('TIEMPO AGOTADO');
    else winChallenge();
    return;
  }
  if (mode.garbageMs && (garbageAccum += dt) >= mode.garbageMs) {
    garbageAccum = 0;
    addGarbage();
    if (gameOver) return;
  }
  if (freezeLeft > 0) freezeLeft -= dt;
  else dropAccum += dt;
  if (dropAccum >= dropInterval) {
    dropAccum = 0;
    if (!collide(current.shape, current.x, current.y + 1)) {
      current.y++;
      lastMoveRotated = false;
    } else {
      lockPiece();
      if (gameOver) return; // endGame() can't cancel the frame requested below
    }
  }
  draw();
  animId = requestAnimationFrame(loop);
}

function init() {
  board = createBoard();
  if (mode.prefilled) prefillBoard();
  elapsed = 0;
  garbageAccum = 0;
  score = 0;
  lines = 0;
  level = 1;
  paused = false;
  gameOver = false;
  pendingTypes = [];
  freezeLeft = 0;
  combo = 0;
  b2b = false;
  effect = null;
  dropInterval = 1000;
  dropAccum = 0;
  lastTime = performance.now();
  next = createPiece(randomType());
  spawn();
  updateHUD();
  goalEl.textContent = mode.goal;
  modeButtons.forEach((btn, i) => btn.classList.toggle('active', MODES[i] === mode));
  overlay.classList.add('hidden');
  cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  unlockAudio();
  if (e.code === 'KeyM') { muted = !muted; return; }
  if (e.code === 'KeyP') { togglePause(); return; }
  if (paused || gameOver) return;
  switch (e.code) {
    case 'ArrowLeft':
      if (!collide(current.shape, current.x - 1, current.y)) { current.x--; lastMoveRotated = false; }
      break;
    case 'ArrowRight':
      if (!collide(current.shape, current.x + 1, current.y)) { current.x++; lastMoveRotated = false; }
      break;
    case 'ArrowDown':
      softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      tryRotate();
      break;
    case 'Space':
      e.preventDefault();
      hardDrop();
      break;
  }
  updateHUD();
});

restartBtn.addEventListener('click', init);
nextBtn.addEventListener('click', () => startMode(MODES[MODES.indexOf(mode) + 1]));

const modeButtons = MODES.map(m => {
  const btn = document.createElement('button');
  btn.textContent = m.name;
  btn.addEventListener('click', () => {
    btn.blur(); // so Space drops the piece instead of clicking again
    startMode(m);
  });
  modeList.appendChild(btn);
  return btn;
});

const skinButtons = SKIN_IDS.map(id => {
  const btn = document.createElement('button');
  btn.textContent = window.SKINS[id].name;
  btn.addEventListener('click', () => {
    btn.blur(); // same reason as the mode buttons
    applySkin(id);
  });
  skinList.appendChild(btn);
  return btn;
});

setSkin(savedSkin());
init();
