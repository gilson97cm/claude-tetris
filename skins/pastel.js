'use strict';

(() => {
  const INK = [74, 63, 107];

  // blend a '#rrggbb' color toward an rgb triple
  function mix(hex, target, amount) {
    const channels = target.map((t, i) => {
      const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
      return Math.round(v + (t - v) * amount);
    });
    return `rgb(${channels.join(',')})`;
  }

  const shadeCache = {};

  function shadesOf(color) {
    return shadeCache[color] ??= {
      top: mix(color, [255, 255, 255], 0.45),
      // white has no hue to stand out from the light board: it needs a stronger edge
      edge: mix(color, INK, color === '#ffffff' ? 0.55 : 0.35),
      ghost: mix(color, INK, 0.5),
      ghostEdge: mix(color, [24, 8, 56], 0.95),
    };
  }

  function drawBlock(context, px, py, size, color) {
    const shades = shadesOf(color);
    // pastels vanish at low alpha on a light board: the ghost uses darker shades
    const ghost = context.globalAlpha < 0.5;
    const outer = size - 2;
    const line = Math.max(1, Math.round(size / (ghost ? 10 : 15)));
    const inner = outer - line * 2;
    const radius = size * 0.25;
    const x = px + 1;
    const y = py + 1;

    context.save();
    // edge ring and body never overlap, so translucent blocks stay even
    context.beginPath();
    context.roundRect(x, y, outer, outer, radius);
    context.roundRect(x + line, y + line, inner, inner, radius - line);
    context.fillStyle = ghost ? shades.ghostEdge : shades.edge;
    context.fill('evenodd');

    if (ghost) {
      context.fillStyle = shades.ghost;
    } else {
      const shine = context.createLinearGradient(0, y + line, 0, y + line + inner);
      shine.addColorStop(0, shades.top);
      shine.addColorStop(0.4, color);
      context.fillStyle = shine;
    }
    context.beginPath();
    context.roundRect(x + line, y + line, inner, inner, radius - line);
    context.fill();
    context.restore();
  }

  (window.SKINS ??= {}).pastel = {
    name: 'Pastel',
    colors: [
      null,
      '#96e2ee', // I - cyan
      '#fbe58c', // O - yellow
      '#cba9f0', // T - purple
      '#abe3a2', // S - green
      '#f79c9c', // Z - red
      '#9aabf2', // J - indigo
      '#fdc08c', // L - orange
      '#fbb3da', // + - pink
      '#cba793', // U - brown
      '#74c9b7', // Y - teal
      '#ffffff', // single - white
      '#bccad6', // hollow - grey
      '#aaa2c4', // bomb
      '#aaa2c4', // bolt
      '#aaa2c4', // dye
      '#aaa2c4', // gravity
      '#aaa2c4', // freeze
      '#ec8df2', // wildcard - magenta
      '#94929f', // garbage
    ],
    grid: '#ddd3ea',
    icon: '#4a2358',
    flash: '#7350b8', // the default white and cyan vanish on the light board
    freeze: '#0e7490',
    css: {
      '--bg': '#f3ecf9',
      '--text': '#4a3f6b',
      '--surface': '#fdfaff',
      '--border': '#d3c5e6',
      '--board-shadow': '0 8px 32px rgba(122, 96, 168, 0.25)',
      '--accent': '#7350b8',
      '--accent-hover': '#5f3fa0',
      '--on-accent': '#ffffff',
      '--label': '#6f6189',
      '--muted': '#665a80',
      '--control-bg': '#fdfaff',
      '--control-border': '#cdbde3',
      '--control-text': '#5c5078',
      '--overlay-bg': 'rgba(250, 245, 255, 0.86)',
      '--danger': '#b8325a',
      '--success': '#28734a',
      '--radius': '10px',
      '--font': "'Nunito', 'Segoe UI', system-ui, -apple-system, sans-serif",
    },
    drawBlock,
  };
})();
