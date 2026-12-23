'use strict';

(() => {
  const GARBAGE = 19; // dim block: barely glows
  const MAX_SPRITES = 64;
  const sprites = new Map();

  // shadowBlur is slow, so each color and size is rendered once and then copied
  function getSprite(size, color, dim) {
    const key = `${color}|${size}|${dim}`;
    let sprite = sprites.get(key);
    if (sprite) return sprite;

    const pad = Math.ceil(size * 0.3); // room for the glow
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.ceil(size + pad * 2);
    const g = canvas.getContext('2d');
    const line = Math.max(1, size / 15);
    const inset = 1 + line / 2;
    const side = size - inset * 2;
    g.translate(pad, pad);

    // dark interior tinted with the block color
    g.fillStyle = '#000';
    g.fillRect(inset, inset, side, side);
    g.globalAlpha = dim ? 0.12 : 0.22;
    g.fillStyle = color;
    g.fillRect(inset, inset, side, side);
    g.globalAlpha = 1;

    g.strokeStyle = color;
    g.lineWidth = line;
    g.shadowColor = color;
    g.shadowBlur = size * (dim ? 0.08 : 0.27);
    g.strokeRect(inset, inset, side, side);

    // hot core of the tube
    if (!dim) {
      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(255,255,255,0.45)';
      g.lineWidth = line / 2;
      g.strokeRect(inset, inset, side, side);
    }

    sprite = { canvas, pad };
    if (sprites.size >= MAX_SPRITES) sprites.clear();
    sprites.set(key, sprite);
    return sprite;
  }

  (window.SKINS ??= {}).neon = {
    name: 'Neon',
    colors: [
      null,
      '#00f0ff', // I - cyan
      '#fff200', // O - yellow
      '#a82bff', // T - purple
      '#39ff14', // S - green
      '#ff1f3d', // Z - red
      '#3d5cff', // J - indigo
      '#ff8a00', // L - orange
      '#ff7ab8', // + - pink
      '#b9784a', // U - brown
      '#00a884', // Y - teal
      '#ffffff', // single - white
      '#8fb0c4', // hollow - grey
      '#7c7cc4', // bomb
      '#7c7cc4', // bolt
      '#7c7cc4', // dye
      '#7c7cc4', // gravity
      '#7c7cc4', // freeze
      '#ff00e6', // wildcard - magenta
      '#5c5c68', // garbage
    ],
    grid: '#16162a',
    icon: '#ffffff',
    css: {
      '--bg': '#000000',
      '--text': '#e6f7ff',
      '--surface': '#030308',
      '--border': '#00a5b8',
      '--board-shadow': '0 0 28px rgba(0, 240, 255, 0.35)',
      '--accent': '#00f0ff',
      '--accent-hover': '#8ff8ff',
      '--on-accent': '#000000',
      '--label': '#ff5cf0',
      '--muted': '#a3a3c8',
      '--control-bg': '#0a0a18',
      '--control-border': '#4a3a8c',
      '--control-text': '#c4c4e8',
      '--overlay-bg': 'rgba(0, 0, 0, 0.78)',
      '--danger': '#ff4d67',
      '--success': '#39ff14',
      '--radius': '4px',
    },
    drawBlock(context, px, py, size, color, colorIndex) {
      const { canvas, pad } = getSprite(size, color, colorIndex === GARBAGE);
      // thin outlines vanish at ghost alpha: stack copies to make it readable
      const copies = context.globalAlpha < 0.5 ? 3 : 1;
      for (let i = 0; i < copies; i++) context.drawImage(canvas, px - pad, py - pad);
    },
  };
})();
