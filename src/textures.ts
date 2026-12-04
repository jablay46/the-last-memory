// Procedural canvas textures — warm, hand-painted, clean-stylized (PLAN.md).
// No external assets: every texture is drawn once at load from the plan
// palette, so the game stays fully offline with zero runtime AI/API calls.

import * as THREE from 'three';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function toTexture(c: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

// Deterministic pseudo-random so textures look the same every load.
function mulberry(seed: number): () => number {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wood floor: long planks with warm tone variation + dark seams + grain. */
export function woodFloorTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  const rnd = mulberry(7);
  const tones = ['#7a5c40', '#6b4f3a', '#8a6a48', '#5d4632', '#75573c', '#83643f'];
  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    // Plank joints staggered per row.
    let x = r % 2 === 0 ? 0 : -128;
    while (x < 512) {
      const w = 170 + rnd() * 120;
      g.fillStyle = tones[Math.floor(rnd() * tones.length)];
      g.fillRect(x, r * rh, w, rh);
      // Grain: a few soft darker strokes along the plank.
      g.strokeStyle = 'rgba(40,26,16,0.18)';
      g.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const gy = r * rh + 6 + rnd() * (rh - 12);
        g.beginPath();
        g.moveTo(x + 4, gy);
        g.bezierCurveTo(x + w * 0.3, gy + 2, x + w * 0.7, gy - 2, x + w - 4, gy);
        g.stroke();
      }
      // Butt joint.
      g.fillStyle = 'rgba(30,20,12,0.85)';
      g.fillRect(x + w - 2, r * rh, 2, rh);
      x += w;
    }
    // Row seam.
    g.fillStyle = 'rgba(30,20,12,0.9)';
    g.fillRect(0, r * rh, 512, 2);
  }
  return toTexture(c, 6, 3);
}

/** Warm cream plaster: subtle blotches + faint speckles, never flat. */
export function plasterTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  const rnd = mulberry(21);
  g.fillStyle = '#ddd5c5';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const v = rnd();
    g.fillStyle = v < 0.5 ? 'rgba(190,170,140,0.10)' : 'rgba(240,232,210,0.10)';
    const r = 12 + rnd() * 34;
    g.beginPath();
    g.arc(rnd() * 256, rnd() * 256, r, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = 'rgba(120,100,75,0.06)';
    g.fillRect(rnd() * 256, rnd() * 256, 1.5, 1.5);
  }
  return toTexture(c, 6, 1);
}

/** Ceiling: dark warm wood planks running across the room. */
export function ceilingPlankTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  const rnd = mulberry(33);
  const tones = ['#4a3826', '#54402c', '#413221', '#5a4630'];
  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = r % 2 === 0 ? 0 : -150;
    while (x < 512) {
      const w = 180 + rnd() * 130;
      g.fillStyle = tones[Math.floor(rnd() * tones.length)];
      g.fillRect(x, r * rh, w, rh);
      g.fillStyle = 'rgba(20,12,6,0.9)';
      g.fillRect(x + w - 2, r * rh, 2, rh);
      x += w;
    }
    g.fillStyle = 'rgba(20,12,6,0.9)';
    g.fillRect(0, r * rh, 512, 2);
  }
  return toTexture(c, 6, 3);
}

/** Wainscot: dark brown panels with vertical seams + a top rail line. */
export function wainscotTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 128);
  const rnd = mulberry(55);
  g.fillStyle = '#51483e';
  g.fillRect(0, 0, 512, 128);
  // Panel seams every 64 px with a lighter inner edge.
  for (let x = 0; x <= 512; x += 64) {
    g.fillStyle = 'rgba(20,14,8,0.85)';
    g.fillRect(x, 8, 3, 112);
    g.fillStyle = 'rgba(220,200,160,0.14)';
    g.fillRect(x + 3, 8, 2, 112);
  }
  // Subtle tone variation per panel.
  for (let x = 0; x < 512; x += 64) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,230,190,0.05)' : 'rgba(0,0,0,0.07)';
    g.fillRect(x, 8, 64, 112);
  }
  // Top rail.
  g.fillStyle = '#6b5a44';
  g.fillRect(0, 0, 512, 8);
  g.fillStyle = 'rgba(255,230,190,0.18)';
  g.fillRect(0, 0, 512, 2);
  return toTexture(c, 12, 1);
}

/** Rug with a visible border pattern: outer border, inner field, diamonds. */
export function rugTexture(base: string, border: string, inner: string): THREE.CanvasTexture {
  const [c, g] = canvas(256, 192);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 192);
  // Outer border band.
  g.fillStyle = border;
  g.fillRect(0, 0, 256, 18);
  g.fillRect(0, 174, 256, 18);
  g.fillRect(0, 0, 18, 192);
  g.fillRect(238, 0, 18, 192);
  // Inner field.
  g.fillStyle = inner;
  g.fillRect(26, 26, 204, 140);
  // Diamond motif row.
  g.fillStyle = border;
  for (let i = 0; i < 5; i++) {
    const cx = 48 + i * 40;
    const cy = 96;
    g.beginPath();
    g.moveTo(cx, cy - 16);
    g.lineTo(cx + 12, cy);
    g.lineTo(cx, cy + 16);
    g.lineTo(cx - 12, cy);
    g.closePath();
    g.fill();
  }
  // Corner dots.
  g.fillStyle = base;
  for (const [dx, dy] of [[36, 36], [220, 36], [36, 156], [220, 156]] as const) {
    g.beginPath();
    g.arc(dx, dy, 5, 0, Math.PI * 2);
    g.fill();
  }
  return toTexture(c, 1, 1);
}

/** Soft radial pool of light for floors (additive). Warm or cool. */
export function lightPoolTexture(inner: string, outer: string): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  const grad = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.55, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Moonlight shaft alpha: bright in the middle, fading to transparent at the
 * left/right edges and toward the bottom, so the beam has no hard edges.
 * (White — tint it with the material color.)
 */
export function shaftTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 256);
  // Horizontal falloff: transparent edges, bright centre.
  const horiz = g.createLinearGradient(0, 0, 128, 0);
  horiz.addColorStop(0, 'rgba(255,255,255,0)');
  horiz.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  horiz.addColorStop(0.75, 'rgba(255,255,255,0.85)');
  horiz.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = horiz;
  g.fillRect(0, 0, 128, 256);
  // Vertical falloff: bright at the top (window), gone at the floor.
  g.globalCompositeOperation = 'destination-in';
  const vert = g.createLinearGradient(0, 0, 0, 256);
  vert.addColorStop(0, 'rgba(255,255,255,1)');
  vert.addColorStop(0.7, 'rgba(255,255,255,0.55)');
  vert.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = vert;
  g.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Mirror glass: pale blue-grey with a diagonal shine band. */
export function mirrorTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 256);
  const grad = g.createLinearGradient(0, 0, 128, 256);
  grad.addColorStop(0, '#b8cdd8');
  grad.addColorStop(0.5, '#8fa8bd');
  grad.addColorStop(1, '#6d8598');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 256);
  // Diagonal shine.
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.beginPath();
  g.moveTo(20, 256);
  g.lineTo(70, 0);
  g.lineTo(95, 0);
  g.lineTo(45, 256);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.14)';
  g.beginPath();
  g.moveTo(80, 256);
  g.lineTo(120, 0);
  g.lineTo(128, 0);
  g.lineTo(100, 256);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Vertical cream/tan stripes — lampshades, throws, mugs (ref 4). */
export function stripeTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 64);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 === 0 ? '#ddd5c5' : '#c89b65';
    g.fillRect(i * 8, 0, 8, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Children's crayon drawings on aged paper — ORIGINAL doodles drawn
 * procedurally (rainbow + sun; stick family + dog; star fairy). Style
 * reference only; no artwork is copied from any source image.
 */
export function drawingTexture(variant: number): THREE.CanvasTexture {
  const [c, g] = canvas(128, 160);
  const rnd = mulberry(100 + variant * 17);
  // Aged paper.
  g.fillStyle = '#e8dcc0';
  g.fillRect(0, 0, 128, 160);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = 'rgba(180,160,120,0.12)';
    g.beginPath();
    g.arc(rnd() * 128, rnd() * 160, 4 + rnd() * 12, 0, Math.PI * 2);
    g.fill();
  }
  // Crayon stroke helper: a wobbly line in a crayon colour.
  const crayon = (color: string, width: number) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
  };
  const wobble = (x1: number, y1: number, x2: number, y2: number) => {
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2 + (rnd() - 0.5) * 8, (y1 + y2) / 2 + (rnd() - 0.5) * 8, x2, y2);
    g.stroke();
  };
  const stickFigure = (x: number, y: number, s: number, color: string) => {
    crayon(color, 2.5);
    g.beginPath();
    g.arc(x, y, 7 * s, 0, Math.PI * 2);
    g.stroke();
    wobble(x, y + 7 * s, x, y + 26 * s);
    wobble(x, y + 12 * s, x - 9 * s, y + 20 * s);
    wobble(x, y + 12 * s, x + 9 * s, y + 20 * s);
    wobble(x, y + 26 * s, x - 7 * s, y + 42 * s);
    wobble(x, y + 26 * s, x + 7 * s, y + 42 * s);
  };
  if (variant === 0) {
    // Rainbow + sun + grass.
    const cols = ['#c0392b', '#e67e22', '#f1c40f', '#27ae60', '#2980b9'];
    cols.forEach((col, i) => {
      crayon(col, 5);
      g.beginPath();
      g.arc(64, 118, 52 - i * 8, Math.PI, 0);
      g.stroke();
    });
    crayon('#f1c40f', 3);
    g.beginPath();
    g.arc(104, 26, 12, 0, Math.PI * 2);
    g.stroke();
    for (let a = 0; a < 8; a++) {
      const t = (a / 8) * Math.PI * 2;
      wobble(104 + Math.cos(t) * 14, 26 + Math.sin(t) * 14, 104 + Math.cos(t) * 22, 26 + Math.sin(t) * 22);
    }
    crayon('#27ae60', 3);
    wobble(8, 140, 120, 140);
  } else if (variant === 1) {
    // Stick family + dog + house.
    stickFigure(34, 52, 1, '#2980b9');
    stickFigure(64, 56, 0.85, '#c0392b');
    stickFigure(92, 60, 0.7, '#27ae60');
    crayon('#8a5a3a', 2.5);
    g.beginPath();
    g.ellipse(100, 128, 14, 8, 0, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(114, 122, 6, 0, Math.PI * 2);
    g.stroke();
    crayon('#c0392b', 3);
    g.strokeRect(14, 108, 26, 22);
    g.beginPath();
    g.moveTo(10, 110);
    g.lineTo(27, 94);
    g.lineTo(44, 110);
    g.stroke();
  } else {
    // Star fairy + stars + flowers.
    stickFigure(64, 62, 1.1, '#7d3c98');
    crayon('#f1c40f', 2.5);
    g.beginPath();
    g.moveTo(56, 66);
    g.lineTo(44, 52);
    g.lineTo(52, 74);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(72, 66);
    g.lineTo(84, 52);
    g.lineTo(76, 74);
    g.closePath();
    g.stroke();
    for (const [sx, sy] of [[20, 30], [108, 34], [24, 96], [104, 100]] as const) {
      crayon('#f1c40f', 2);
      wobble(sx - 5, sy, sx + 5, sy);
      wobble(sx, sy - 5, sx, sy + 5);
    }
    for (const [fx, fy, col] of [[30, 138, '#c0392b'], [64, 142, '#2980b9'], [98, 138, '#e67e22']] as const) {
      crayon(col, 2.5);
      g.beginPath();
      g.arc(fx, fy, 5, 0, Math.PI * 2);
      g.stroke();
      wobble(fx, fy + 5, fx, fy + 14);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Aged parchment letter — abstract cursive-like scribble lines (no legible
 * words) + a wax seal. Style reference only; no handwriting is copied.
 */
export function letterTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 320);
  const rnd = mulberry(77);
  g.fillStyle = '#d8c49a';
  g.fillRect(0, 0, 256, 320);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = 'rgba(150,120,70,0.10)';
    g.beginPath();
    g.arc(rnd() * 256, rnd() * 320, 6 + rnd() * 18, 0, Math.PI * 2);
    g.fill();
  }
  // Creases.
  g.strokeStyle = 'rgba(120,90,50,0.25)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, 108);
  g.lineTo(256, 100);
  g.stroke();
  g.beginPath();
  g.moveTo(0, 216);
  g.lineTo(256, 224);
  g.stroke();
  // Cursive-like scribble lines.
  g.strokeStyle = 'rgba(90,70,50,0.75)';
  g.lineWidth = 1.4;
  g.lineCap = 'round';
  for (let row = 0; row < 13; row++) {
    const y = 34 + row * 20;
    let x = 24 + rnd() * 10;
    g.beginPath();
    g.moveTo(x, y);
    while (x < 226) {
      const nx = x + 6 + rnd() * 10;
      const ny = y + Math.sin((x / 26) + row) * 3 + (rnd() - 0.5) * 3;
      g.quadraticCurveTo((x + nx) / 2, y - 4 - rnd() * 3, nx, ny);
      x = nx;
    }
    g.stroke();
  }
  // Wax seal.
  g.fillStyle = '#8a3a2e';
  g.beginPath();
  g.arc(196, 282, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,220,190,0.35)';
  g.beginPath();
  g.arc(192, 278, 4, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Rose window: radial tracery in cool blue-white on deep blue. */
export function roseWindowTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#1d2c46';
  g.fillRect(0, 0, 256, 256);
  const cx = 128;
  const cy = 128;
  // Glass: radial cool gradient.
  const grad = g.createRadialGradient(cx, cy, 8, cx, cy, 126);
  grad.addColorStop(0, '#dfeaf5');
  grad.addColorStop(0.5, '#8fa8c8');
  grad.addColorStop(1, '#3a5578');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, 122, 0, Math.PI * 2);
  g.fill();
  // Tracery: rings + spokes + petals.
  g.strokeStyle = '#22344f';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(cx, cy, 118, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, 62, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, 26, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
    g.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
    g.stroke();
  }
  // Petal arcs between spokes.
  g.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.beginPath();
    g.arc(cx + Math.cos(a + 0.39) * 90, cy + Math.sin(a + 0.39) * 90, 22, 0, Math.PI * 2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
