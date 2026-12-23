'use strict';

(() => {
  // 10×10 texture: H/l lighten and d/D darken the block color, '.' leaves it as is
  const TEXTURE = [
    'HHHHHHHHHl',
    'Hlllllll.D',
    'Hl.l.l...D',
    'Hll.l...dD',
    'Hl.l...d.D',
    'Hl....d.dD',
    'Hl...d.d.D',
    'Hl..d.d.dD',
    'H..d.d.ddD',
    'lDDDDDDDDD',
  ];
  const SHADES = {
    H: 'rgba(255,255,255,0.5)',
    l: 'rgba(255,255,255,0.2)',
    d: 'rgba(0,0,0,0.2)',
    D: 'rgba(0,0,0,0.5)',
  };
  const MAX_TILES = 64;
  const tiles = new Map();

  function renderTile(color, w, h) {
    const tile = document.createElement('canvas');
    tile.width = w;
    tile.height = h;
    const t = tile.getContext('2d');
    t.fillStyle = color;
    t.fillRect(0, 0, w, h);
    // rounded edges, so sizes that aren't a multiple of 10 leave no gaps
    const edge = (i, length) => Math.round(i * length / TEXTURE.length);
    TEXTURE.forEach((row, r) => {
      [...row].forEach((shade, c) => {
        if (!SHADES[shade]) return;
        const x = edge(c, w), y = edge(r, h);
        t.fillStyle = SHADES[shade];
        t.fillRect(x, y, edge(c + 1, w) - x, edge(r + 1, h) - y);
      });
    });
    return tile;
  }

  function getTile(color, w, h) {
    const key = `${color}|${w}|${h}`;
    let tile = tiles.get(key);
    if (!tile) {
      if (tiles.size >= MAX_TILES) tiles.clear();
      tile = renderTile(color, w, h);
      tiles.set(key, tile);
    }
    return tile;
  }

  (window.SKINS ??= {}).pixel = {
    name: 'Pixel art',
    colors: [
      null,
      '#00e8d8', // I - cyan
      '#f8d818', // O - yellow
      '#9848f0', // T - purple
      '#38c838', // S - green
      '#e83020', // Z - red
      '#3c6cfc', // J - blue
      '#f88828', // L - orange
      '#f878b8', // + - pink
      '#a06030', // U - brown
      '#008888', // Y - teal
      '#fcfcfc', // single - white
      '#a8b8c8', // hollow - grey
      '#50507c', // bomb
      '#50507c', // bolt
      '#50507c', // dye
      '#50507c', // gravity
      '#50507c', // freeze
      '#d808c0', // wildcard - magenta
      '#686868', // garbage
    ],
    grid: '#282850',
    icon: '#fcfcfc',
    css: {
      '--bg': '#101028',
      '--text': '#f8f8f8',
      '--surface': '#000008',
      '--border': '#6868b8',
      '--board-shadow': '0 0 0 3px #6868b8, 9px 9px 0 3px #000008',
      '--accent': '#f8d818',
      '--accent-hover': '#fcf080',
      '--on-accent': '#101028',
      '--label': '#9898d8',
      '--muted': '#b8b8d8',
      '--control-bg': '#202050',
      '--control-border': '#6868b8',
      '--control-text': '#d8d8f8',
      '--overlay-bg': 'rgba(0, 0, 24, 0.85)',
      '--danger': '#f85840',
      '--success': '#58e858',
      '--radius': '0px',
      '--font': "'Lucida Console', Monaco, 'DejaVu Sans Mono', monospace",
    },
    drawBlock(context, px, py, size, color) {
      const x = Math.round(px), y = Math.round(py);
      const w = Math.round(px + size) - x, h = Math.round(py + size) - y;
      context.drawImage(getTile(color, w, h), x, y);
    },
  };
})();
