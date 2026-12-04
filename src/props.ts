// Procedural stylized props — clean, low-poly, palette-matched models built
// through the AssetManager pipeline. When a real Meshy GLB lands in the
// manifest for a slot, AssetManager.build() swaps it in; until then these
// are what the player sees. Feet at y=0, centred on x/z.

import * as THREE from 'three';
import { PALETTE } from './palette';
import { mirrorTexture, stripeTexture, drawingTexture, letterTexture, roseWindowTexture } from './textures';

export type PropKind =
  | 'sofa' | 'coffeeTable' | 'shelf' | 'armchair' | 'bed' | 'wardrobe'
  | 'nightstand' | 'desk' | 'floorLamp' | 'fireplace' | 'tapeRecorder'
  | 'pictureFrame' | 'hangingLamp' | 'pedestal' | 'coatRack' | 'consoleTable'
  | 'mirror' | 'umbrellaStand' | 'candleCluster' | 'wallSconce' | 'sideTable'
  | 'pottedPlant' | 'bookStack' | 'vaseFlowers' | 'curtains'
  | 'crateCluster' | 'teaTable' | 'bathtub' | 'fallenDoor' | 'roseWindow' | 'drawing'
  | 'vanity' | 'chest' | 'rockingChair' | 'wallShelf' | 'sewingBasket' | 'shoePair';

const std = (color: number, rough = 0.9, emissive = 0x000000, emissiveIntensity = 1): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, emissive, emissiveIntensity });

function box(
  parent: THREE.Group, w: number, h: number, d: number,
  x: number, y: number, z: number, mat: THREE.Material,
  opts: { rx?: number; ry?: number; rz?: number } = {},
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(
  parent: THREE.Group, rTop: number, rBottom: number, h: number,
  x: number, y: number, z: number, mat: THREE.Material, seg = 14,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function sphere(
  parent: THREE.Group, r: number,
  x: number, y: number, z: number, mat: THREE.Material,
  scale: [number, number, number] = [1, 1, 1],
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
  m.position.set(x, y, z);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** Small painted canvas (house / hills / sun) in the plan palette. */
export function paintingTexture(variant: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 96;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 96);
  sky.addColorStop(0, '#647C8E');
  sky.addColorStop(1, '#DDD5C5');
  g.fillStyle = sky;
  g.fillRect(0, 0, 128, 96);
  g.fillStyle = '#C89B65';
  g.beginPath();
  g.arc(96 + variant * 4, 22, 11, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#51483E';
  g.beginPath();
  g.moveTo(0, 72);
  g.quadraticCurveTo(40, 52 + variant * 6, 80, 68);
  g.quadraticCurveTo(110, 78, 128, 66);
  g.lineTo(128, 96);
  g.lineTo(0, 96);
  g.fill();
  g.fillStyle = '#3a2f26';
  g.beginPath();
  g.moveTo(0, 86);
  g.quadraticCurveTo(60, 74, 128, 84);
  g.lineTo(128, 96);
  g.lineTo(0, 96);
  g.fill();
  // Little house silhouette.
  g.fillStyle = '#2a211a';
  g.fillRect(48, 52, 26, 22);
  g.beginPath();
  g.moveTo(44, 54);
  g.lineTo(61, 40);
  g.lineTo(78, 54);
  g.fill();
  g.fillStyle = '#C89B65';
  g.fillRect(58, 60, 7, 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BOOK_COLORS = [0x647c8e, 0xc89b65, 0x8a5a3a, 0x54606e, 0x6b4f3a, 0x7a6a55];

function addBooks(parent: THREE.Group, x0: number, y: number, z: number, count: number, seed: number): void {
  let x = x0;
  for (let i = 0; i < count; i++) {
    const w = 0.05 + ((seed + i * 7) % 3) * 0.015;
    const h = 0.24 + ((seed + i * 11) % 4) * 0.04;
    const lean = i === count - 1 ? -0.22 : 0;
    box(parent, w, h, 0.16, x + w / 2, y + h / 2, z, std(BOOK_COLORS[(seed + i) % BOOK_COLORS.length], 0.85), { rz: lean });
    x += w + 0.012;
  }
}

/** A lit candle: cream wax + warm emissive flame. No light — emissive only. */
function candle(parent: THREE.Group, x: number, y: number, z: number, h = 0.16): void {
  cyl(parent, 0.025, 0.028, h, x, y + h / 2, z, std(0xe8e0cc, 0.7), 8);
  sphere(parent, 0.02, x, y + h + 0.025, z, std(0xffc46b, 0.4, 0xffb347, 2.2), [1, 1.4, 1]);
}

/** A small stack of books, slightly askew — for tables and mantels. */
function bookStack(parent: THREE.Group, x: number, y: number, z: number, seed: number): void {
  const cols = [0x647c8e, 0x8a5a3a, 0x54606e];
  for (let i = 0; i < 3; i++) {
    const w = 0.3 - i * 0.03;
    box(parent, w, 0.045, 0.22 - i * 0.015, x, y + 0.023 + i * 0.047, z,
      std(cols[(seed + i) % cols.length], 0.85), { ry: (i - 1) * 0.18 });
  }
}

export function buildProceduralProp(kind: PropKind, variant = 1): THREE.Group {
  const g = new THREE.Group();
  const wood = std(PALETTE.brown);
  const woodDark = std(0x3a2f26);
  const tan = std(PALETTE.tan);
  const slate = std(PALETTE.slate);
  const cream = std(PALETTE.cream);
  const creamLight = std(0xe8e0cc);

  switch (kind) {
    case 'sofa': {
      // 2.4 x 0.9, seat height ~0.45
      box(g, 2.4, 0.42, 0.9, 0, 0.21, 0, slate);
      box(g, 2.4, 0.62, 0.22, 0, 0.62, -0.34, slate);
      box(g, 0.22, 0.55, 0.9, -1.09, 0.62, 0, slate);
      box(g, 0.22, 0.55, 0.9, 1.09, 0.62, 0, slate);
      // Seat cushions (slightly lighter, soft look) + back cushions.
      const cushion = std(0x74889a);
      box(g, 1.02, 0.16, 0.78, -0.52, 0.5, 0.02, cushion);
      box(g, 1.02, 0.16, 0.78, 0.52, 0.5, 0.02, cushion);
      box(g, 1.02, 0.5, 0.14, -0.52, 0.78, -0.24, cushion, { rx: -0.12 });
      box(g, 1.02, 0.5, 0.14, 0.52, 0.78, -0.24, cushion, { rx: -0.12 });
      // Accent cushions (ref 4): warm tan + slate-blue, leaning on the back.
      box(g, 0.38, 0.36, 0.12, -0.62, 0.82, -0.14, std(PALETTE.tan, 0.9), { rx: -0.18, ry: 0.12 });
      box(g, 0.38, 0.36, 0.12, 0.62, 0.82, -0.14, std(0x54606e, 0.9), { rx: -0.18, ry: -0.12 });
      // Short wooden feet.
      for (const [fx, fz] of [[-1.1, -0.38], [1.1, -0.38], [-1.1, 0.38], [1.1, 0.38]] as const) {
        box(g, 0.08, 0.08, 0.08, fx, 0.04, fz, woodDark);
      }
      break;
    }
    case 'coffeeTable': {
      box(g, 1.6, 0.07, 0.9, 0, 0.76, 0, wood);
      box(g, 1.4, 0.05, 0.7, 0, 0.2, 0, woodDark);
      for (const [lx, lz] of [[-0.72, -0.37], [0.72, -0.37], [-0.72, 0.37], [0.72, 0.37]] as const) {
        box(g, 0.07, 0.72, 0.07, lx, 0.38, lz, wood);
      }
      // Lived-in top: a stack of books + a lit candle.
      bookStack(g, -0.45, 0.8, -0.1, 5);
      candle(g, 0.5, 0.8, 0.15, 0.14);
      // Lace doily + open puzzle box + scattered pieces (ref 2).
      const doily = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.012, 18),
        std(0xefe8d8, 0.95),
      );
      doily.position.set(-0.45, 0.8, -0.1);
      doily.castShadow = true;
      doily.receiveShadow = true;
      g.add(doily);
      box(g, 0.26, 0.07, 0.18, 0.12, 0.835, -0.28, std(0x3f5a3a, 0.85));
      box(g, 0.26, 0.015, 0.18, 0.12, 0.9, -0.38, std(0x3f5a3a, 0.85), { rx: -0.9 });
      for (const [px, pz, col] of [[0.32, 0.05, 0xc89b65], [0.02, 0.18, 0x647c8e], [-0.18, 0.22, 0xddd5c5]] as const) {
        box(g, 0.05, 0.012, 0.05, px, 0.8, pz, std(col, 0.9), { ry: 0.5 });
      }
      break;
    }
    case 'shelf': {
      box(g, 0.06, 1.9, 0.4, -0.87, 0.95, 0, wood);
      box(g, 0.06, 1.9, 0.4, 0.87, 0.95, 0, wood);
      box(g, 1.8, 0.06, 0.4, 0, 0.5, 0, wood);
      box(g, 1.8, 0.06, 0.4, 0, 1.05, 0, wood);
      box(g, 1.8, 0.06, 0.4, 0, 1.6, 0, wood);
      box(g, 1.8, 0.06, 0.4, 0, 1.93, 0, wood);
      addBooks(g, -0.78, 0.53, 0, 7, 3);
      addBooks(g, -0.5, 1.08, 0, 5, 11);
      addBooks(g, 0.1, 1.63, 0, 4, 7);
      // Two striped-shade mini lamps + a blue pot on the top shelf (ref 4).
      const stripeMat = new THREE.MeshStandardMaterial({ map: stripeTexture(), roughness: 0.9 });
      for (const lx of [-0.62, 0.62]) {
        cyl(g, 0.05, 0.06, 0.03, lx, 1.98, 0, woodDark, 8);
        cyl(g, 0.012, 0.012, 0.2, lx, 2.08, 0, woodDark, 6);
        const sh = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.13, 12, 1, true), stripeMat);
        sh.position.set(lx, 2.22, 0);
        sh.castShadow = true;
        g.add(sh);
        sphere(g, 0.03, lx, 2.17, 0, std(0xffe6b0, 0.6, 0xffe6b0, 1.6));
      }
      cyl(g, 0.06, 0.08, 0.16, 0, 2.04, 0, std(0x647c8e, 0.6), 10);
      break;
    }
    case 'armchair': {
      box(g, 0.9, 0.42, 0.9, 0, 0.21, 0, cream);
      box(g, 0.9, 0.6, 0.2, 0, 0.62, -0.35, cream);
      box(g, 0.2, 0.5, 0.9, -0.35, 0.6, 0, cream);
      box(g, 0.2, 0.5, 0.9, 0.35, 0.6, 0, cream);
      box(g, 0.72, 0.14, 0.72, 0, 0.48, 0.02, creamLight);
      break;
    }
    case 'bed': {
      box(g, 1.8, 0.32, 2.4, 0, 0.16, 0, wood);
      box(g, 1.8, 0.95, 0.16, 0, 0.48, -1.16, wood);
      box(g, 1.7, 0.2, 2.3, 0, 0.42, 0, cream);
      // Blanket, folded back over the foot half.
      box(g, 1.72, 0.08, 1.25, 0, 0.55, 0.45, std(0x54606e));
      box(g, 1.72, 0.16, 0.1, 0, 0.5, 1.02, std(0x54606e));
      // Pillow.
      box(g, 1.3, 0.13, 0.45, 0, 0.58, -0.85, creamLight, { rx: -0.15 });
      // Four-poster (ref 3): posts + top frame + heavy red curtains,
      // lantern garland + banner above the bed.
      const post = std(0x3a2f26);
      for (const [px, pz] of [[-0.85, -1.15], [0.85, -1.15], [-0.85, 1.15], [0.85, 1.15]] as const) {
        cyl(g, 0.05, 0.06, 2.2, px, 1.1, pz, post, 8);
        sphere(g, 0.07, px, 2.24, pz, tan);
      }
      box(g, 0.08, 0.08, 2.4, -0.85, 2.2, 0, post);
      box(g, 0.08, 0.08, 2.4, 0.85, 2.2, 0, post);
      box(g, 1.78, 0.08, 0.08, 0, 2.2, -1.15, post);
      box(g, 1.78, 0.08, 0.08, 0, 2.2, 1.15, post);
      const curtainMat = std(0x7a3a2e, 0.95);
      // Curtains on both long sides, tied back toward the headboard.
      for (const sx of [-1, 1]) {
        box(g, 0.06, 1.9, 0.85, sx * 0.88, 1.25, -0.6, curtainMat, { rz: sx * 0.06 });
        box(g, 0.06, 1.9, 0.85, sx * 0.88, 1.25, 0.75, curtainMat, { rz: sx * 0.06 });
      }
      // Garland: a thin line with tiny warm lanterns above the bed.
      cyl(g, 0.008, 0.008, 1.7, 0, 2.42, -0.4, woodDark, 4).rotation.z = Math.PI / 2;
      for (let i = 0; i < 5; i++) {
        sphere(g, 0.035, -0.68 + i * 0.34, 2.36, -0.4, std(0xffc46b, 0.4, 0xffb347, 2.0));
      }
      // Small olive banner at the foot rail.
      box(g, 0.5, 0.35, 0.02, 0, 1.95, 1.16, std(0x6a6a3f, 0.95));
      break;
    }
    case 'wardrobe': {
      box(g, 1.6, 2.3, 0.6, 0, 1.15, 0, wood);
      box(g, 1.7, 0.1, 0.66, 0, 2.32, 0, woodDark);
      box(g, 0.72, 1.9, 0.04, -0.38, 1.15, 0.31, std(0x5d5145));
      box(g, 0.72, 1.9, 0.04, 0.38, 1.15, 0.31, std(0x5d5145));
      sphere(g, 0.035, -0.08, 1.15, 0.34, tan);
      sphere(g, 0.035, 0.08, 1.15, 0.34, tan);
      break;
    }
    case 'nightstand': {
      box(g, 0.6, 0.68, 0.5, 0, 0.34, 0, wood);
      box(g, 0.5, 0.22, 0.03, 0, 0.48, 0.26, std(0x5d5145));
      sphere(g, 0.03, 0, 0.48, 0.28, tan);
      // The last letter, lit by a vintage anglepoise lamp (ref 7, M06):
      // brass base, articulated arms, black shade + warm bulb, a stack of
      // old envelopes and the parchment letter on the top.
      cyl(g, 0.07, 0.09, 0.03, -0.15, 0.7, -0.05, std(0xb08d57, 0.4), 12);
      const armMat = std(0x1a1a1a, 0.5);
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), armMat);
      arm1.position.set(-0.15, 0.79, -0.05);
      arm1.rotation.z = 0.5;
      arm1.castShadow = true;
      g.add(arm1);
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), armMat);
      arm2.position.set(-0.08, 0.9, -0.05);
      arm2.rotation.z = -0.9;
      arm2.castShadow = true;
      g.add(arm2);
      const aShade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 12, 1, true), std(0x1a1a1a, 0.6));
      aShade.position.set(0.0, 0.94, -0.02);
      aShade.rotation.z = 0.9;
      aShade.castShadow = true;
      g.add(aShade);
      sphere(g, 0.03, 0.0, 0.9, -0.02, std(0xffe6b0, 0.6, 0xffe6b0, 1.8));
      for (let i = 0; i < 3; i++) {
        box(g, 0.2, 0.012, 0.14, 0.17, 0.69 + i * 0.013, -0.12, std(0xe2d7bd, 0.95), { ry: (i - 1) * 0.15 });
      }
      const letter = new THREE.Mesh(
        new THREE.PlaneGeometry(0.26, 0.32),
        new THREE.MeshStandardMaterial({ map: letterTexture(), roughness: 0.95 }),
      );
      letter.rotation.x = -Math.PI / 2;
      letter.rotation.z = -0.35;
      letter.position.set(-0.03, 0.69, 0.1);
      letter.receiveShadow = true;
      g.add(letter);
      break;
    }
    case 'desk': {
      box(g, 1.4, 0.07, 0.7, 0, 0.76, 0, wood);
      box(g, 0.45, 0.72, 0.62, 0.42, 0.36, 0, woodDark);
      box(g, 0.4, 0.2, 0.03, 0.42, 0.5, 0.32, std(0x5d5145));
      box(g, 0.07, 0.72, 0.07, -0.62, 0.38, -0.28, wood);
      box(g, 0.07, 0.72, 0.07, -0.62, 0.38, 0.28, wood);
      // Desk dressing (ref 6, M05 child's desk): a salmon-pink shaded lamp,
      // mint-green drawer boxes, pencil cup with crayons, scattered crayons.
      cyl(g, 0.09, 0.11, 0.03, -0.5, 0.81, -0.18, cream, 12);
      cyl(g, 0.012, 0.012, 0.3, -0.5, 0.97, -0.18, woodDark, 6);
      const pinkShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.16, 14, 1, true),
        std(0xd88a7a, 0.9),
      );
      pinkShade.position.set(-0.5, 1.14, -0.18);
      pinkShade.castShadow = true;
      g.add(pinkShade);
      sphere(g, 0.035, -0.5, 1.08, -0.18, std(0xffe6b0, 0.6, 0xffe6b0, 1.4));
      box(g, 0.3, 0.22, 0.28, 0.35, 0.91, -0.14, std(0x9db8a4, 0.85));
      box(g, 0.3, 0.22, 0.28, 0.35, 1.13, -0.14, std(0x9db8a4, 0.85));
      sphere(g, 0.025, 0.35, 0.91, 0.01, woodDark);
      sphere(g, 0.025, 0.35, 1.13, 0.01, woodDark);
      cyl(g, 0.05, 0.045, 0.12, -0.18, 0.86, -0.16, std(0x3a4a52, 0.7), 10);
      for (let i = 0; i < 4; i++) {
        const c = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6),
          std([0xc0392b, 0x2980b9, 0x27ae60, 0xe67e22][i], 0.7),
        );
        c.position.set(-0.2 + i * 0.025, 0.98, -0.16);
        c.rotation.z = (i - 1.5) * 0.18;
        c.castShadow = true;
        g.add(c);
      }
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6),
          std([0x7d3c98, 0xf1c40f, 0x27ae60][i], 0.7),
        );
        c.position.set(-0.25 + i * 0.13, 0.8, 0.26);
        c.rotation.set(Math.PI / 2, 0, 0.3 * i);
        c.castShadow = true;
        g.add(c);
      }
      // Papers + a book on top.
      box(g, 0.3, 0.02, 0.22, -0.3, 0.81, 0.12, creamLight, { ry: 0.2 });
      box(g, 0.24, 0.05, 0.17, 0.32, 0.82, 0.14, std(0x647c8e), { ry: -0.3 });
      break;
    }
    case 'floorLamp': {
      cyl(g, 0.16, 0.2, 0.05, 0, 0.025, 0, woodDark);
      cyl(g, 0.03, 0.03, 1.65, 0, 0.85, 0, woodDark, 8);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.36, 14, 1, true),
        std(PALETTE.tan, 0.9, PALETTE.tan, 0.55),
      );
      shade.position.set(0, 1.85, 0);
      shade.castShadow = true;
      g.add(shade);
      sphere(g, 0.09, 0, 1.78, 0, std(0xffe6b0, 0.6, 0xffe6b0, 1.6));
      break;
    }
    case 'fireplace': {
      box(g, 0.5, 1.6, 1.6, 0, 0.8, 0, std(0x4a3f35));
      box(g, 0.7, 0.12, 1.9, 0, 1.65, 0, tan);
      // Dark firebox opening + logs + faint ember glow.
      box(g, 0.06, 0.9, 0.9, -0.24, 0.55, 0, std(0x120d09, 1));
      cyl(g, 0.05, 0.05, 0.7, -0.2, 0.22, -0.2, woodDark, 8).rotation.z = Math.PI / 2;
      cyl(g, 0.05, 0.05, 0.7, -0.2, 0.22, 0.2, woodDark, 8).rotation.z = Math.PI / 2;
      const ember = new THREE.Mesh(
        new THREE.PlaneGeometry(0.7, 0.5),
        new THREE.MeshBasicMaterial({ color: 0x8a4a22, transparent: true, opacity: 0.55 }),
      );
      ember.position.set(-0.27, 0.35, 0);
      ember.rotation.y = -Math.PI / 2;
      g.add(ember);
      // Mantel dressing: two lit candles + a small framed photo.
      candle(g, 0.1, 1.71, -0.5, 0.13);
      candle(g, 0.1, 1.71, 0.5, 0.16);
      const mini = buildProceduralProp('pictureFrame', 4);
      mini.scale.setScalar(0.55);
      mini.position.set(0.1, 1.95, 0);
      mini.rotation.y = -Math.PI / 2;
      g.add(mini);
      break;
    }
    case 'tapeRecorder': {
      // 1998 portable tape recorder: body, two reels, buttons, speaker grille.
      box(g, 0.42, 0.14, 0.26, 0, 0.07, 0, std(0x2e2a26, 0.7));
      box(g, 0.36, 0.02, 0.2, 0, 0.15, 0, std(0x1a1714, 0.6));
      const reelMat = std(0xddd5c5, 0.5);
      const r1 = cyl(g, 0.045, 0.045, 0.02, -0.09, 0.16, 0, reelMat, 12);
      const r2 = cyl(g, 0.045, 0.045, 0.02, 0.09, 0.16, 0, reelMat, 12);
      r1.name = 'reel';
      r2.name = 'reel';
      for (let i = 0; i < 4; i++) {
        box(g, 0.1, 0.02, 0.025, 0.12 + i * 0.035, 0.15, 0.1, std(i === 0 ? 0xc0392b : 0x8a7a5a, 0.6));
      }
      // Speaker grille dots.
      for (let i = 0; i < 3; i++) {
        box(g, 0.02, 0.01, 0.16, -0.17, 0.15, -0.05 + i * 0.05, std(0x4a4238, 0.9));
      }
      break;
    }
    case 'pictureFrame': {
      const frame = std(PALETTE.brown, 0.8);
      box(g, 0.62, 0.05, 0.04, 0, 0.26, 0, frame);
      box(g, 0.62, 0.05, 0.04, 0, -0.26, 0, frame);
      box(g, 0.05, 0.57, 0.04, -0.285, 0, 0, frame);
      box(g, 0.05, 0.57, 0.04, 0.285, 0, 0, frame);
      const canvas = new THREE.Mesh(
        new THREE.PlaneGeometry(0.52, 0.47),
        new THREE.MeshStandardMaterial({ map: paintingTexture(variant), roughness: 0.9 }),
      );
      canvas.position.set(0, 0, 0.021);
      g.add(canvas);
      break;
    }
    case 'hangingLamp': {
      cyl(g, 0.015, 0.015, 0.7, 0, 2.85, 0, woodDark, 6);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.3, 0.3, 14, 1, true),
        std(PALETTE.tan, 0.9, PALETTE.tan, 0.5),
      );
      shade.position.set(0, 2.45, 0);
      shade.castShadow = true;
      g.add(shade);
      sphere(g, 0.08, 0, 2.38, 0, std(0xffe6b0, 0.6, 0xffe6b0, 1.8));
      break;
    }
    case 'pedestal': {
      box(g, 0.9, 1.1, 0.6, 0, 0.55, 0, wood);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.5, 0.08),
        std(0x0e1a22, 0.4, 0x647c8e, 1.4),
      );
      screen.position.set(0, 1.35, 0.1);
      screen.rotation.x = -0.25;
      screen.castShadow = true;
      g.add(screen);
      box(g, 0.4, 0.05, 0.1, 0, 1.12, 0.28, slate);
      break;
    }
    case 'coatRack': {
      cyl(g, 0.05, 0.05, 1.9, 0, 0.95, 0, wood, 8);
      box(g, 0.5, 0.08, 0.5, 0, 1.9, 0, tan);
      sphere(g, 0.04, 0.22, 1.82, 0, tan);
      sphere(g, 0.04, -0.22, 1.82, 0, tan);
      // Two coats left hanging — the house was lived in.
      box(g, 0.34, 0.95, 0.06, 0.2, 1.32, 0.06, slate, { rz: 0.06 });
      box(g, 0.3, 0.8, 0.06, -0.2, 1.38, -0.04, std(0x6b4f3a), { rz: -0.08 });
      // A hat on the top hook.
      cyl(g, 0.16, 0.17, 0.05, 0, 1.97, 0, woodDark, 12);
      cyl(g, 0.09, 0.09, 0.09, 0, 2.03, 0, woodDark, 12);
      break;
    }
    case 'consoleTable': {
      box(g, 1.6, 0.08, 0.6, 0, 0.95, 0, wood);
      for (const [lx, lz] of [[-0.72, -0.22], [0.72, -0.22], [-0.72, 0.22], [0.72, 0.22]] as const) {
        box(g, 0.07, 0.95, 0.07, lx, 0.48, lz, wood);
      }
      // A small vase.
      cyl(g, 0.05, 0.07, 0.22, 0.5, 1.1, 0, std(0x647c8e, 0.6), 10);
      // Lit candles + a book stack + bottles (ref 1) — the table is dressed.
      candle(g, -0.35, 0.99, -0.1, 0.15);
      candle(g, -0.2, 0.99, 0.12, 0.12);
      bookStack(g, 0.15, 0.99, -0.05, 3);
      cyl(g, 0.035, 0.035, 0.2, -0.62, 1.09, 0.1, std(0x3a4a2a, 0.4), 8);
      cyl(g, 0.012, 0.02, 0.06, -0.62, 1.22, 0.1, std(0x3a4a2a, 0.4), 6);
      cyl(g, 0.03, 0.03, 0.16, -0.52, 1.07, -0.14, std(0x6b4f3a, 0.4), 8);
      break;
    }
    case 'mirror': {
      // Tall wall mirror: dark wood frame, pale reflective panel.
      const frame = std(PALETTE.brown, 0.8);
      box(g, 0.7, 0.05, 0.05, 0, 0.62, 0, frame);
      box(g, 0.7, 0.05, 0.05, 0, -0.62, 0, frame);
      box(g, 0.05, 1.3, 0.05, -0.325, 0, 0, frame);
      box(g, 0.05, 1.3, 0.05, 0.325, 0, 0, frame);
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.6, 1.2),
        new THREE.MeshStandardMaterial({ map: mirrorTexture(), metalness: 0.25, roughness: 0.18, emissive: 0x2a3a44, emissiveIntensity: 0.4 }),
      );
      glass.position.set(0, 0, 0.026);
      g.add(glass);
      break;
    }
    case 'umbrellaStand': {
      cyl(g, 0.14, 0.11, 0.55, 0, 0.275, 0, std(PALETTE.terracotta, 0.8), 12);
      // Three umbrellas leaning out at angles.
      for (const [tiltZ, tiltX, col] of [[0.22, 0.1, 0x647c8e], [-0.2, -0.08, 0x6b4f3a], [0.08, 0.2, 0x51483e]] as const) {
        const u = cyl(g, 0.02, 0.02, 0.85, 0, 0.75, 0, std(col, 0.85), 6);
        u.rotation.z = tiltZ;
        u.rotation.x = tiltX;
      }
      break;
    }
    case 'candleCluster': {
      // Wooden tray with three lit candles of different heights.
      box(g, 0.34, 0.03, 0.16, 0, 0.015, 0, woodDark);
      candle(g, -0.11, 0.03, 0, 0.18);
      candle(g, 0, 0.03, 0, 0.13);
      candle(g, 0.11, 0.03, 0, 0.16);
      break;
    }
    case 'wallSconce': {
      // Wall bracket + warm shade + bulb. Mounts on a wall, faces +z.
      box(g, 0.08, 0.3, 0.05, 0, 0, -0.02, woodDark);
      box(g, 0.22, 0.04, 0.14, 0, 0.12, 0.05, wood);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.16, 12, 1, true),
        std(PALETTE.tan, 0.9, PALETTE.tan, 0.6),
      );
      shade.position.set(0, 0.22, 0.08);
      shade.castShadow = true;
      g.add(shade);
      sphere(g, 0.045, 0, 0.17, 0.08, std(0xffe6b0, 0.6, 0xffe6b0, 1.8));
      break;
    }
    case 'sideTable': {
      // Small round table with a book stack + a lit candle.
      cyl(g, 0.3, 0.3, 0.05, 0, 0.72, 0, wood, 14);
      cyl(g, 0.04, 0.05, 0.7, 0, 0.36, 0, woodDark, 8);
      cyl(g, 0.2, 0.22, 0.04, 0, 0.02, 0, woodDark, 12);
      bookStack(g, -0.05, 0.75, -0.05, 7);
      candle(g, 0.16, 0.75, 0.12, 0.13);
      break;
    }
    case 'pottedPlant': {
      // Terracotta pot + stylized green leaves.
      cyl(g, 0.16, 0.12, 0.3, 0, 0.15, 0, std(PALETTE.terracotta, 0.85), 12);
      cyl(g, 0.14, 0.14, 0.03, 0, 0.3, 0, std(0x3a2f26, 1), 12);
      const leaf = std(PALETTE.leafGreen, 0.9);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const l = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.55 + (i % 3) * 0.12, 6), leaf);
        l.position.set(Math.cos(a) * 0.08, 0.55, Math.sin(a) * 0.08);
        l.rotation.set(Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45);
        l.castShadow = true;
        g.add(l);
      }
      break;
    }
    case 'bookStack': {
      bookStack(g, 0, 0, 0, 4);
      break;
    }
    case 'vaseFlowers': {
      // Small vase with a few stems + soft blossoms.
      cyl(g, 0.05, 0.07, 0.2, 0, 0.1, 0, std(0x647c8e, 0.6), 10);
      const stem = std(PALETTE.leafGreen, 0.9);
      const bloom = [0xc89b65, 0xddd5c5, 0xb98a7a];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        cyl(g, 0.008, 0.008, 0.28, Math.cos(a) * 0.03, 0.32, Math.sin(a) * 0.03, stem, 5).rotation.z = Math.cos(a) * 0.25;
        sphere(g, 0.035, Math.cos(a) * 0.07, 0.46, Math.sin(a) * 0.07, std(bloom[i % 3], 0.8));
      }
      break;
    }
    case 'curtains': {
      // Window dressing: rod + two gathered panels flanking the window.
      // Built for a 1.6 m window centred on the slot origin, facing +z.
      cyl(g, 0.02, 0.02, 2.3, 0, 2.62, 0.06, std(PALETTE.brass, 0.5, 0, 1), 8).rotation.z = Math.PI / 2;
      const cloth = std(0x54606e, 0.95);
      for (const sx of [-1, 1]) {
        const panel = new THREE.Group();
        panel.position.set(sx * 1.0, 0, 0.06);
        for (let i = 0; i < 4; i++) {
          box(panel, 0.09, 2.5, 0.07, -0.18 + i * 0.12, 1.28, (i % 2) * 0.03, cloth);
        }
        // Tie-back: the panel narrows at the middle.
        box(panel, 0.5, 0.06, 0.09, 0, 1.05, 0.02, std(PALETTE.tan, 0.9));
        g.add(panel);
      }
      break;
    }
    case 'crateCluster': {
      // Stacked crates + paint cans + a tall golden birdcage (ref 1).
      const crateMat = std(0x6b4f3a, 0.95);
      box(g, 0.55, 0.55, 0.55, 0, 0.275, 0, crateMat);
      box(g, 0.55, 0.05, 0.55, 0, 0.5, 0, woodDark);
      box(g, 0.42, 0.42, 0.42, 0.05, 0.76, 0.05, crateMat, { ry: 0.3 });
      cyl(g, 0.09, 0.09, 0.22, 0.5, 0.11, -0.3, std(0x647c8e, 0.5), 10);
      const tipped = cyl(g, 0.09, 0.09, 0.22, 0.5, 0.09, 0.25, std(0xb08d57, 0.5), 10);
      tipped.rotation.z = Math.PI / 2;
      // Birdcage on top of the crates.
      const brass = std(0xb08d57, 0.35);
      cyl(g, 0.16, 0.18, 0.03, 0.05, 0.99, 0.05, brass, 14);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        cyl(g, 0.006, 0.006, 0.3, 0.05 + Math.cos(a) * 0.13, 1.15, 0.05 + Math.sin(a) * 0.13, brass, 4);
      }
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass);
      dome.position.set(0.05, 1.3, 0.05);
      dome.castShadow = true;
      g.add(dome);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12), brass);
      ring.position.set(0.05, 1.45, 0.05);
      ring.castShadow = true;
      g.add(ring);
      cyl(g, 0.008, 0.008, 0.2, 0.05, 1.12, 0.05, woodDark, 4).rotation.z = Math.PI / 2;
      sphere(g, 0.03, 0.05, 1.16, 0.05, std(0x647c8e, 0.8));
      break;
    }
    case 'teaTable': {
      // Round side table with a teapot + striped mugs (ref 4).
      cyl(g, 0.35, 0.35, 0.04, 0, 0.72, 0, wood, 16);
      cyl(g, 0.04, 0.05, 0.7, 0, 0.36, 0, woodDark, 8);
      cyl(g, 0.2, 0.22, 0.04, 0, 0.02, 0, woodDark, 12);
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), std(0x647c8e, 0.5));
      pot.scale.y = 0.8;
      pot.position.set(0.08, 0.82, -0.05);
      pot.castShadow = true;
      g.add(pot);
      const spout = cyl(g, 0.012, 0.02, 0.12, 0.17, 0.84, -0.05, std(0x647c8e, 0.5), 6);
      spout.rotation.z = -0.9;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 12), std(0x647c8e, 0.5));
      handle.position.set(-0.01, 0.82, -0.05);
      handle.castShadow = true;
      g.add(handle);
      cyl(g, 0.035, 0.03, 0.08, -0.12, 0.78, 0.1, std(0xddd5c5, 0.85), 10);
      cyl(g, 0.035, 0.03, 0.08, 0.05, 0.78, 0.16, std(0xc89b65, 0.85), 10);
      break;
    }
    case 'bathtub': {
      // Cream clawfoot bathtub (ref 3) — long axis along local x.
      box(g, 1.7, 0.55, 0.7, 0, 0.275, 0, cream);
      box(g, 1.55, 0.05, 0.55, 0, 0.5, 0, std(0x647c8e, 0.3, 0x647c8e, 0.5));
      box(g, 1.76, 0.04, 0.06, 0, 0.56, -0.34, creamLight);
      box(g, 1.76, 0.04, 0.06, 0, 0.56, 0.34, creamLight);
      box(g, 0.06, 0.04, 0.74, -0.83, 0.56, 0, creamLight);
      box(g, 0.06, 0.04, 0.74, 0.83, 0.56, 0, creamLight);
      for (const [fx, fz] of [[-0.72, -0.28], [0.72, -0.28], [-0.72, 0.28], [0.72, 0.28]] as const) {
        sphere(g, 0.06, fx, 0.05, fz, std(0xb08d57, 0.4));
      }
      cyl(g, 0.02, 0.02, 0.3, -0.78, 0.7, 0, std(0xb08d57, 0.4), 6);
      const tap = cyl(g, 0.015, 0.015, 0.18, -0.72, 0.82, 0, std(0xb08d57, 0.4), 6);
      tap.rotation.z = Math.PI / 2;
      break;
    }
    case 'fallenDoor': {
      // A door panel leaning against the wall (ref 3), X-braced like the
      // entrance doors. The lean is baked into the subgroup.
      const door = new THREE.Group();
      door.position.set(0, 1.08, 0);
      door.rotation.z = -0.18;
      box(door, 0.06, 2.2, 0.9, 0, 0, 0, wood);
      for (const sx of [-1, 1]) {
        box(door, 0.02, 1.7, 0.08, sx * 0.04, 0, 0, woodDark, { rx: 0.5 });
        box(door, 0.02, 1.7, 0.08, sx * 0.04, 0, 0, woodDark, { rx: -0.5 });
      }
      sphere(door, 0.035, 0.05, 0, 0.32, tan);
      g.add(door);
      break;
    }
    case 'roseWindow': {
      // Circular rose window streaming cool moonlight (ref 3).
      const ringM = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 28), std(0x3a2f26, 0.8));
      ringM.position.set(0, 0, 0.01);
      g.add(ringM);
      const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.66, 28),
        new THREE.MeshStandardMaterial({
          map: roseWindowTexture(),
          emissive: 0x8fa8c8,
          emissiveIntensity: 0.55,
          emissiveMap: roseWindowTexture(),
          roughness: 0.4,
        }),
      );
      glass.position.set(0, 0, 0.02);
      g.add(glass);
      break;
    }
    case 'drawing': {
      // A child's crayon drawing pinned to the wall (ref 6, M05).
      const backing = new THREE.Mesh(
        new THREE.PlaneGeometry(0.44, 0.54),
        std(0xe8dcc0, 0.95),
      );
      backing.position.set(0, 0, 0.004);
      g.add(backing);
      const sheet = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.5),
        new THREE.MeshStandardMaterial({ map: drawingTexture(variant), roughness: 0.95 }),
      );
      sheet.position.set(0, 0, 0.01);
      sheet.rotation.z = (variant - 1) * 0.05;
      g.add(sheet);
      break;
    }
    case 'vanity': {
      // Dressing table with a standing mirror, perfume bottles and a stool.
      // Built facing +z (front toward the room); the mirror stands on the
      // back edge against the wall.
      box(g, 1.2, 0.06, 0.5, 0, 0.78, 0, wood);
      box(g, 0.06, 0.78, 0.46, -0.57, 0.39, 0, wood);
      box(g, 0.06, 0.78, 0.46, 0.57, 0.39, 0, wood);
      box(g, 1.0, 0.2, 0.03, 0, 0.62, 0.26, std(0x5d5145));
      sphere(g, 0.03, -0.2, 0.62, 0.28, tan);
      sphere(g, 0.03, 0.2, 0.62, 0.28, tan);
      // Standing mirror with a wood frame.
      const frame = std(PALETTE.brown, 0.8);
      box(g, 0.74, 0.04, 0.04, 0, 1.9, -0.2, frame);
      box(g, 0.74, 0.04, 0.04, 0, 0.85, -0.2, frame);
      box(g, 0.04, 1.1, 0.04, -0.35, 1.38, -0.2, frame);
      box(g, 0.04, 1.1, 0.04, 0.35, 1.38, -0.2, frame);
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, 1.0),
        new THREE.MeshStandardMaterial({ map: mirrorTexture(), metalness: 0.25, roughness: 0.18, emissive: 0x2a3a44, emissiveIntensity: 0.4 }),
      );
      glass.position.set(0, 1.38, -0.18);
      g.add(glass);
      // Perfume bottles, a brush and a lit candle on the tabletop.
      cyl(g, 0.035, 0.045, 0.14, -0.4, 0.88, 0.05, std(0x647c8e, 0.5), 10);
      cyl(g, 0.03, 0.04, 0.11, -0.28, 0.865, -0.08, std(0x8a5a3a, 0.5), 10);
      box(g, 0.16, 0.02, 0.04, 0.35, 0.82, 0.05, std(0xb08d57, 0.6), { ry: 0.5 });
      candle(g, 0.45, 0.81, -0.1, 0.12);
      // Round stool in front of the table.
      cyl(g, 0.19, 0.19, 0.05, 0, 0.45, 0.62, cream, 14);
      cyl(g, 0.17, 0.17, 0.03, 0, 0.49, 0.62, tan, 14);
      for (const [lx, lz] of [[-0.14, 0.48], [0.14, 0.48], [-0.14, 0.76], [0.14, 0.76]] as const) {
        cyl(g, 0.02, 0.02, 0.44, lx, 0.22, lz, woodDark, 6);
      }
      break;
    }
    case 'chest': {
      // Wooden trunk at the foot of the bed: brass bands, clasps, and a
      // folded blanket on the lid.
      box(g, 0.95, 0.4, 0.55, 0, 0.2, 0, wood);
      box(g, 0.9, 0.12, 0.5, 0, 0.46, 0, woodDark);
      const brass = std(PALETTE.brass, 0.4);
      for (const bx of [-0.3, 0.3]) {
        box(g, 0.06, 0.42, 0.02, bx, 0.21, 0.28, brass);
        box(g, 0.06, 0.02, 0.56, bx, 0.52, 0, brass);
      }
      box(g, 0.08, 0.1, 0.02, -0.15, 0.42, 0.28, brass);
      box(g, 0.08, 0.1, 0.02, 0.15, 0.42, 0.28, brass);
      box(g, 0.6, 0.09, 0.4, 0.05, 0.56, 0, std(0x54606e, 0.9), { ry: 0.08 });
      box(g, 0.6, 0.02, 0.12, 0.05, 0.61, 0, cream, { ry: 0.08 });
      for (const [fx, fz] of [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]] as const) {
        box(g, 0.07, 0.06, 0.07, fx, 0.03, fz, woodDark);
      }
      break;
    }
    case 'rockingChair': {
      // Wooden rocking chair with a cushion and a blanket over one arm.
      // Built facing +z.
      box(g, 0.55, 0.07, 0.5, 0, 0.42, 0, wood);
      for (const sx of [-1, 1]) {
        box(g, 0.06, 0.85, 0.06, sx * 0.24, 0.85, -0.22, wood, { rx: -0.12 });
        box(g, 0.06, 0.05, 0.45, sx * 0.27, 0.62, 0, wood);
        box(g, 0.05, 0.2, 0.05, sx * 0.27, 0.52, 0.2, wood);
        box(g, 0.05, 0.4, 0.05, sx * 0.24, 0.22, 0.2, wood);
        box(g, 0.05, 0.4, 0.05, sx * 0.24, 0.22, -0.2, wood);
      }
      box(g, 0.5, 0.1, 0.04, 0, 0.75, -0.26, wood, { rx: -0.12 });
      box(g, 0.5, 0.1, 0.04, 0, 1.05, -0.29, wood, { rx: -0.12 });
      // Cream back cushion — keeps the chair from reading as a dark ladder
      // from behind (it faces the room's main sightline from the door).
      box(g, 0.46, 0.42, 0.08, 0, 0.9, -0.28, creamLight, { rx: -0.12 });
      box(g, 0.48, 0.08, 0.44, 0, 0.49, 0, creamLight);
      // Rockers: flat centre + upturned tips.
      for (const sx of [-0.26, 0.26]) {
        box(g, 0.05, 0.04, 0.5, sx, 0.03, 0, woodDark);
        box(g, 0.05, 0.04, 0.22, sx, 0.07, 0.3, woodDark, { rx: -0.35 });
        box(g, 0.05, 0.04, 0.22, sx, 0.07, -0.3, woodDark, { rx: 0.35 });
      }
      // Folded blanket draped over the left armrest.
      box(g, 0.1, 0.06, 0.4, -0.27, 0.68, 0, tan, { ry: 0.1 });
      box(g, 0.1, 0.22, 0.03, -0.31, 0.55, 0.05, tan);
      break;
    }
    case 'wallShelf': {
      // Wall-mounted shelf with standing books, jars and a lying stack.
      // Centred on the slot origin, faces +z.
      box(g, 1.5, 0.06, 0.26, 0, 0, 0, wood);
      box(g, 0.05, 0.18, 0.05, -0.6, -0.1, -0.08, woodDark);
      box(g, 0.05, 0.18, 0.05, 0.6, -0.1, -0.08, woodDark);
      addBooks(g, -0.65, 0.03, 0, 6, 5);
      cyl(g, 0.05, 0.06, 0.14, 0.0, 0.1, 0, std(0x647c8e, 0.6), 10);
      cyl(g, 0.045, 0.05, 0.11, 0.14, 0.085, 0, std(0x8a5a3a, 0.6), 10);
      bookStack(g, 0.45, 0.03, 0, 9);
      break;
    }
    case 'sewingBasket': {
      // Woven basket with a folded cloth, a spool and yarn balls.
      cyl(g, 0.22, 0.18, 0.3, 0, 0.15, 0, std(0x8a6a48, 0.95), 12);
      cyl(g, 0.23, 0.23, 0.03, 0, 0.3, 0, woodDark, 12);
      box(g, 0.3, 0.05, 0.2, 0.05, 0.32, 0, cream, { ry: 0.4 });
      box(g, 0.2, 0.16, 0.03, 0.2, 0.22, 0.08, cream, { rx: 0.1 });
      cyl(g, 0.035, 0.035, 0.09, -0.08, 0.36, 0.05, std(0xc0392b, 0.7), 8);
      sphere(g, 0.05, 0.14, 0.32, -0.08, slate);
      sphere(g, 0.045, -0.12, 0.32, 0.1, tan);
      break;
    }
    case 'shoePair': {
      // Two worn shoes by the door, slightly askew.
      const shoe = (cx: number, cz: number, ry: number): void => {
        const s = new THREE.Group();
        s.position.set(cx, 0, cz);
        s.rotation.y = ry;
        box(s, 0.09, 0.06, 0.26, 0, 0.03, 0, std(0x3a2f26, 0.95));
        box(s, 0.09, 0.05, 0.08, 0, 0.025, 0.15, std(0x2a211a, 0.95));
        box(s, 0.08, 0.04, 0.05, 0, 0.02, -0.12, woodDark);
        g.add(s);
      };
      shoe(-0.09, 0, 0.15);
      shoe(0.1, 0.06, -0.2);
      break;
    }
  }
  return g;
}
