import * as THREE from 'three';
import { FRAGMENTS, type FragmentDef } from './fragments';
import { PALETTE } from './palette';
import { AssetManager, type AssetSlot } from './assets';
import { buildProceduralProp } from './props';
import {
  woodFloorTexture, plasterTexture, ceilingPlankTexture, wainscotTexture,
  rugTexture, lightPoolTexture, shaftTexture,
} from './textures';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Interactable {
  id: string;
  label: string;
  /** Root object used for raycasting (visible mesh or invisible hitbox). */
  object: THREE.Object3D;
  enabled: () => boolean;
  onInteract: () => void;
}

export type DoorId = 'livingRoom' | 'bedroom';

export interface Door {
  id: DoorId;
  mesh: THREE.Mesh;
  /** Collider active while the door is closed. */
  collider: AABB;
  locked: boolean;
  lockedMessage: string;
  open: boolean;
  opening: boolean;
  angle: number;
}

const WALL_H = 3.2;
const WALL_T = 0.2;

/**
 * Furniture manifest — every prop is a slot in the asset pipeline.
 * glb names a CC0 GLB under public/assets/ (see ASSETS-CC0.md) where one
 * is wired in; null = procedural. To swap a slot, set glb to
 * 'assets/<name>.glb' — no code change needed. Colliders match the Week 1
 * box blockout.
 */
export const FURNITURE_SLOTS: AssetSlot[] = [
  // Entrance
  { id: 'console-table', room: 'Entrance', kind: 'consoleTable', position: [-9.5, 0, -3.6], glb: null, collider: { minX: -10.3, maxX: -8.7, minZ: -3.9, maxZ: -3.3 } },
  { id: 'coat-rack', room: 'Entrance', kind: 'coatRack', position: [-11.3, 0, 3.8], glb: null, collider: { minX: -11.35, maxX: -11.25, minZ: 3.75, maxZ: 3.85 } },
  { id: 'mirror', room: 'Entrance', kind: 'mirror', position: [-9.5, 2.05, -4.96], glb: null },
  { id: 'umbrella-stand', room: 'Entrance', kind: 'umbrellaStand', position: [-11.5, 0, -4.2], glb: null, collider: { minX: -11.7, maxX: -11.3, minZ: -4.4, maxZ: -4.0 } },
  { id: 'entrance-side-table', room: 'Entrance', kind: 'sideTable', position: [-6.2, 0, 4.35], glb: null, collider: { minX: -6.55, maxX: -5.85, minZ: 4.0, maxZ: 4.7 } },
  { id: 'entrance-sconce', room: 'Entrance', kind: 'wallSconce', position: [-6.0, 2.1, 4.96], rotationY: Math.PI, glb: null },
  { id: 'entrance-picture-south', room: 'Entrance', kind: 'pictureFrame', position: [-9.0, 1.95, 4.96], rotationY: Math.PI, variant: 2, glb: null },
  { id: 'entrance-picture-west', room: 'Entrance', kind: 'pictureFrame', position: [-11.94, 1.95, 0.5], rotationY: Math.PI / 2, variant: 0, glb: null },
  { id: 'divider-w-picture-living', room: 'Living Room', kind: 'pictureFrame', position: [-3.85, 1.95, 2.8], rotationY: Math.PI / 2, variant: 6, glb: null },
  { id: 'divider-w-picture-entrance', room: 'Entrance', kind: 'pictureFrame', position: [-4.15, 1.95, -2.8], rotationY: -Math.PI / 2, variant: 3, glb: null },
  { id: 'entrance-curtains', room: 'Entrance', kind: 'curtains', position: [-8, 0, -4.82], glb: null },
  // Entrance extras (ref 1): armchair with cream cushion + crate cluster
  // with birdcage and paint cans along the west wall.
  { id: 'entrance-armchair', room: 'Entrance', kind: 'armchair', position: [-11.0, 0, 0.5], rotationY: Math.PI / 2, glb: null, collider: { minX: -11.45, maxX: -10.55, minZ: 0.05, maxZ: 0.95 } },
  { id: 'entrance-crates', room: 'Entrance', kind: 'crateCluster', position: [-11.6, 0, -1.5], glb: null, collider: { minX: -11.95, maxX: -11.0, minZ: -1.85, maxZ: -1.15 } },
  // Living Room
  { id: 'sofa', room: 'Living Room', kind: 'sofa', position: [-1.5, 0, -4.3], glb: 'assets/sofa.glb', collider: { minX: -2.73, maxX: -0.27, minZ: -4.88, maxZ: -3.85 } },
  { id: 'coffee-table', room: 'Living Room', kind: 'coffeeTable', position: [1.8, 0, -1.2], glb: null, collider: { minX: 1.0, maxX: 2.6, minZ: -1.65, maxZ: -0.75 } },
  { id: 'shelf', room: 'Living Room', kind: 'shelf', position: [-1.5, 0, -4.8], glb: 'assets/bookshelf.glb' },
  { id: 'fireplace', room: 'Living Room', kind: 'fireplace', position: [3.7, 0, -4.2], glb: null, collider: { minX: 3.45, maxX: 3.95, minZ: -5.0, maxZ: -3.4 } },
  { id: 'floor-lamp', room: 'Living Room', kind: 'floorLamp', position: [3.4, 0, 4.2], glb: null, collider: { minX: 3.36, maxX: 3.44, minZ: 4.16, maxZ: 4.24 } },
  { id: 'armchair', room: 'Living Room', kind: 'armchair', position: [3.0, 0, -3.2], glb: null, collider: { minX: 2.55, maxX: 3.45, minZ: -3.73, maxZ: -2.75 } },
  { id: 'hanging-lamp', room: 'Living Room', kind: 'hangingLamp', position: [0, 0, 0], glb: null },
  { id: 'living-curtains', room: 'Living Room', kind: 'curtains', position: [0, 0, -4.82], glb: null },
  { id: 'living-side-table', room: 'Living Room', kind: 'sideTable', position: [-3.4, 0, -4.4], glb: null, collider: { minX: -3.75, maxX: -3.05, minZ: -4.75, maxZ: -4.05 } },
  { id: 'living-plant', room: 'Living Room', kind: 'pottedPlant', position: [-3.5, 0, 4.4], glb: null, collider: { minX: -3.7, maxX: -3.3, minZ: 4.2, maxZ: 4.6 } },
  { id: 'living-sconce', room: 'Living Room', kind: 'wallSconce', position: [2.0, 2.1, 4.96], rotationY: Math.PI, glb: null },
  { id: 'living-picture-south', room: 'Living Room', kind: 'pictureFrame', position: [-2.5, 1.95, 4.96], rotationY: Math.PI, variant: 3, glb: null },
  { id: 'living-picture-fireplace', room: 'Living Room', kind: 'pictureFrame', position: [3.7, 2.35, -4.96], variant: 4, glb: null },
  // Five framed pictures above the mantel (ref 2).
  { id: 'living-picture-fireplace-2', room: 'Living Room', kind: 'pictureFrame', position: [3.0, 2.35, -4.96], variant: 6, glb: null },
  { id: 'living-picture-fireplace-3', room: 'Living Room', kind: 'pictureFrame', position: [4.4, 2.35, -4.96], variant: 7, glb: null },
  // Round tea table with teapot + mugs (ref 4).
  { id: 'living-tea-table', room: 'Living Room', kind: 'teaTable', position: [0.5, 0, 3.5], glb: null, collider: { minX: 0.15, maxX: 0.85, minZ: 3.15, maxZ: 3.85 } },
  { id: 'divider-e-picture-living', room: 'Living Room', kind: 'pictureFrame', position: [3.85, 1.95, -2.8], rotationY: -Math.PI / 2, variant: 7, glb: null },
  { id: 'divider-e-picture-bedroom', room: 'Bedroom', kind: 'pictureFrame', position: [4.15, 1.95, 2.8], rotationY: Math.PI / 2, variant: 0, glb: null },
  // Bedroom
  { id: 'bed', room: 'Bedroom', kind: 'bed', position: [8.2, 0, -2.8], glb: null, collider: { minX: 7.3, maxX: 9.1, minZ: -4.15, maxZ: -1.6 } },
  { id: 'wardrobe', room: 'Bedroom', kind: 'wardrobe', position: [11.3, 0, -3.5], glb: 'assets/wardrobe.glb', collider: { minX: 10.5, maxX: 12.1, minZ: -3.8, maxZ: -3.2 } },
  { id: 'nightstand', room: 'Bedroom', kind: 'nightstand', position: [10.6, 0, 3.6], glb: null, collider: { minX: 10.3, maxX: 10.9, minZ: 3.35, maxZ: 3.85 } },
  { id: 'desk', room: 'Bedroom', kind: 'desk', position: [5.2, 0, 4.2], glb: null, collider: { minX: 4.5, maxX: 5.9, minZ: 3.85, maxZ: 4.55 } },
  { id: 'bedroom-curtains', room: 'Bedroom', kind: 'curtains', position: [8, 0, -4.82], glb: null },
  { id: 'bedroom-plant', room: 'Bedroom', kind: 'pottedPlant', position: [11.5, 0, 4.3], glb: null, collider: { minX: 11.3, maxX: 11.7, minZ: 4.1, maxZ: 4.5 } },
  { id: 'bedroom-sconce', room: 'Bedroom', kind: 'wallSconce', position: [7.0, 2.1, 4.96], rotationY: Math.PI, glb: null },
  { id: 'bedroom-picture-south', room: 'Bedroom', kind: 'pictureFrame', position: [9.5, 1.95, 4.96], rotationY: Math.PI, variant: 5, glb: null },
  { id: 'bedroom-picture-desk', room: 'Bedroom', kind: 'pictureFrame', position: [5.2, 2.0, 4.96], rotationY: Math.PI, variant: 1, glb: null },
  { id: 'bedroom-picture-bed', room: 'Bedroom', kind: 'pictureFrame', position: [6.2, 2.2, -4.96], variant: 2, glb: null },
  { id: 'desk-vase', room: 'Bedroom', kind: 'vaseFlowers', position: [4.6, 0.8, 4.35], glb: null },
  // Bedroom extras (refs 3 + 6 + 7): clawfoot bathtub under the rose
  // window, the rose window itself, a fallen door leaning on the east
  // wall, a wall lantern, and the child's drawings pinned above the desk.
  { id: 'bedroom-bathtub', room: 'Bedroom', kind: 'bathtub', position: [11.0, 0, 0.8], rotationY: Math.PI / 2, glb: null, collider: { minX: 10.6, maxX: 11.4, minZ: -0.1, maxZ: 1.7 } },
  { id: 'bedroom-rose-window', room: 'Bedroom', kind: 'roseWindow', position: [11.94, 2.2, 0.5], rotationY: -Math.PI / 2, glb: null },
  { id: 'bedroom-fallen-door', room: 'Bedroom', kind: 'fallenDoor', position: [11.55, 0, 2.2], glb: null, collider: { minX: 11.3, maxX: 11.85, minZ: 1.7, maxZ: 2.7 } },
  { id: 'bedroom-lantern', room: 'Bedroom', kind: 'wallSconce', position: [11.94, 2.0, 1.8], rotationY: -Math.PI / 2, glb: null },
  { id: 'bedroom-drawing-a', room: 'Bedroom', kind: 'drawing', position: [4.55, 1.85, 4.96], rotationY: Math.PI, variant: 0, glb: null },
  { id: 'bedroom-drawing-b', room: 'Bedroom', kind: 'drawing', position: [5.9, 1.9, 4.96], rotationY: Math.PI, variant: 1, glb: null },
  // Bedroom density pass (2026-12-04): the middle of the room read empty.
  // Mid-room floor: chest at the foot of the bed, rocking chair + sewing
  // basket on a second (slate) rug, floor lamp on the south wall. Walls:
  // vanity + mirror on the west wall north of the door, coat stand by the
  // door, shoes by the door, wall shelf on the north wall, curtains framing
  // the rose window, three more pictures + a third drawing. The north
  // window + its curtains (P3) are untouched; the bed, wardrobe, bathtub,
  // rose window and M05/M06 corners are untouched.
  { id: 'bedroom-vanity', room: 'Bedroom', kind: 'vanity', position: [4.5, 0, -2.8], rotationY: Math.PI / 2, glb: null, collider: { minX: 4.2, maxX: 5.4, minZ: -3.4, maxZ: -2.2 } },
  { id: 'bedroom-chest', room: 'Bedroom', kind: 'chest', position: [8.2, 0, -0.95], glb: null, collider: { minX: 7.7, maxX: 8.7, minZ: -1.25, maxZ: -0.65 } },
  { id: 'bedroom-rocking-chair', room: 'Bedroom', kind: 'rockingChair', position: [5.8, 0, 1.2], rotationY: -0.7, glb: null, collider: { minX: 5.3, maxX: 6.3, minZ: 0.7, maxZ: 1.7 } },
  { id: 'bedroom-floor-lamp', room: 'Bedroom', kind: 'floorLamp', position: [7.0, 0, 4.35], glb: null, collider: { minX: 6.9, maxX: 7.1, minZ: 4.25, maxZ: 4.45 } },
  { id: 'bedroom-sewing-basket', room: 'Bedroom', kind: 'sewingBasket', position: [6.6, 0, 1.9], glb: null, collider: { minX: 6.35, maxX: 6.85, minZ: 1.65, maxZ: 2.15 } },
  { id: 'bedroom-coat-stand', room: 'Bedroom', kind: 'coatRack', position: [4.6, 0, -1.5], glb: null, collider: { minX: 4.35, maxX: 4.85, minZ: -1.75, maxZ: -1.25 } },
  { id: 'bedroom-shoes', room: 'Bedroom', kind: 'shoePair', position: [4.75, 0, 1.35], rotationY: Math.PI / 2, glb: null },
  { id: 'bedroom-bookstack-floor', room: 'Bedroom', kind: 'bookStack', position: [9.8, 0, 2.4], glb: null },
  { id: 'bedroom-bookstack-east', room: 'Bedroom', kind: 'bookStack', position: [10.9, 0, -1.9], glb: null },
  // Bedroom bookshelf (user 2026-12-04: still empty area) — fills the bare
  // south-wall stretch between the floor lamp and the nightstand. Reuses the
  // CC0 bookshelf GLB from the Living Room shelf.
  { id: 'bedroom-bookshelf', room: 'Bedroom', kind: 'shelf', position: [8.5, 0, 4.65], rotationY: Math.PI, glb: 'assets/bookshelf.glb', collider: { minX: 8.0, maxX: 9.0, minZ: 4.45, maxZ: 4.85 } },
  { id: 'bedroom-wall-shelf', room: 'Bedroom', kind: 'wallShelf', position: [5.0, 1.7, -4.9], glb: null },
  { id: 'bedroom-rose-curtains', room: 'Bedroom', kind: 'curtains', position: [11.9, 0, 0.5], rotationY: -Math.PI / 2, glb: null },
  { id: 'bedroom-picture-north-2', room: 'Bedroom', kind: 'pictureFrame', position: [9.9, 2.1, -4.96], variant: 4, glb: null },
  { id: 'bedroom-picture-west', room: 'Bedroom', kind: 'pictureFrame', position: [4.15, 1.95, -3.9], rotationY: Math.PI / 2, variant: 6, glb: null },
  { id: 'bedroom-picture-east', room: 'Bedroom', kind: 'pictureFrame', position: [11.94, 1.95, 3.6], rotationY: -Math.PI / 2, variant: 2, glb: null },
  { id: 'bedroom-drawing-c', room: 'Bedroom', kind: 'drawing', position: [6.6, 1.85, 4.96], rotationY: Math.PI, variant: 2, glb: null },
];

export class World {
  readonly scene = new THREE.Scene();
  readonly colliders: AABB[] = [];
  readonly interactables: Interactable[] = [];
  readonly doors: Record<DoorId, Door>;
  readonly fragmentMeshes = new Map<string, THREE.Group>();
  /** Asset pipeline: every prop is a slot; Meshy GLBs swap in via the manifest. */
  readonly assets = new AssetManager();
  private readonly slotGroups = new Map<string, THREE.Group>();
  private readonly reels: THREE.Object3D[] = [];
  private dust: THREE.Points | null = null;
  private clock = 0;

  constructor() {
    this.scene.background = new THREE.Color(0x171009);
    this.scene.fog = new THREE.FogExp2(0x171009, 0.014);
    this.buildLights();
    this.buildShell();
    this.buildRooms();
    this.buildFragments();
    this.doors = this.buildDoors();
    this.buildDust();
    // GLB upgrade path (no-op while every slot is procedural — see assets.ts).
    void this.upgradeSlotsToGLB();
  }

  /** Swap procedural props for validated Meshy GLBs where the manifest names one. */
  async upgradeSlotsToGLB(): Promise<void> {
    for (const slot of FURNITURE_SLOTS) {
      if (!slot.glb) continue;
      const old = this.slotGroups.get(slot.id);
      const { group, report } = await this.assets.build(slot);
      if (old) this.scene.remove(old);
      this.scene.add(group);
      this.slotGroups.set(slot.id, group);
      if (report.warnings.length > 0) console.warn(`[assets] ${report.warnings.join(' | ')}`);
    }
  }

  get assetReports(): ReturnType<AssetManager['getReports']> {
    return this.assets.getReports();
  }

  // ------------------------------------------------------------------ lights
  private buildLights(): void {
    // Warm hemisphere: the ground bounce is deliberately warm and bright
    // enough that ceilings (down-facing) read as dark warm wood, never void.
    const hemi = new THREE.HemisphereLight(0xe8dcc8, 0x8a6f52, 0.95);
    this.scene.add(hemi);
    // Small warm ambient floor so no surface is ever pure black.
    const ambient = new THREE.AmbientLight(0x8a6f52, 0.22);
    this.scene.add(ambient);

    // Cool moonlight through the north windows.
    const moon = new THREE.DirectionalLight(0x8fa8c8, 1.0);
    moon.position.set(6, 9, -8);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -14;
    moon.shadow.camera.right = 14;
    moon.shadow.camera.top = 10;
    moon.shadow.camera.bottom = -10;
    this.scene.add(moon);

    // Warm lamps — one per room, plus two accent lights over the dressed
    // tables (console + nightstand) so the warm pools read clearly.
    const lamp = (x: number, z: number, color: number, intensity = 18, distance = 12): void => {
      const p = new THREE.PointLight(color, intensity, distance, 1.6);
      p.position.set(x, 2.8, z);
      this.scene.add(p);
    };
    lamp(-8, 0, 0xc89b65); // Entrance
    lamp(0, 0, 0xc89b65); // Living Room
    lamp(8, 0, 0xc89b65); // Bedroom, warm like the others
    lamp(-9.5, 2.6, -3.6, 8, 6); // Console table candles
    lamp(10.6, 2.4, 3.6, 8, 6); // Nightstand lamp
  }

  // ------------------------------------------------------------------ helpers
  private mat(color: number, opts: { rough?: number; emissive?: number; emissiveIntensity?: number } = {}): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.9,
      metalness: 0,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 1,
    });
  }

  private box(
    w: number, h: number, d: number,
    x: number, y: number, z: number,
    material: THREE.Material,
    opts: { collide?: boolean; shadow?: boolean } = {},
  ): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = opts.shadow ?? true;
    m.receiveShadow = true;
    this.scene.add(m);
    if (opts.collide) {
      this.colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    }
    return m;
  }

  private wall(x1: number, z1: number, x2: number, z2: number, material: THREE.Material): void {
    const w = Math.abs(x2 - x1);
    const d = Math.abs(z2 - z1);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    this.box(Math.max(w, WALL_T), WALL_H, Math.max(d, WALL_T), cx, WALL_H / 2, cz, material, { collide: true });
  }

  // ------------------------------------------------------------------ shell
  private buildShell(): void {
    const wallMat = new THREE.MeshStandardMaterial({
      map: plasterTexture(), color: 0xffffff, roughness: 0.95, metalness: 0,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      map: woodFloorTexture(), color: 0xffffff, roughness: 0.8, metalness: 0,
    });
    const ceilMat = new THREE.MeshStandardMaterial({
      map: ceilingPlankTexture(), color: 0xffffff, roughness: 0.9, metalness: 0,
    });

    // Floor (whole house) + ceiling
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24.4, 10.4), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24.4, 10.4), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, WALL_H, 0);
    this.scene.add(ceil);

    // Ceiling beams (dark warm wood) — break the flat ceiling plane.
    const beamMat = this.mat(PALETTE.woodDark);
    for (const bx of [-10, -6, -2, 2, 6, 10]) {
      this.box(0.18, 0.16, 10.4, bx, WALL_H - 0.08, 0, beamMat, { shadow: false });
    }

    // Outer walls
    this.wall(-12.2, -5.2, 12.2, -5.0, wallMat); // north
    this.wall(-12.2, 5.0, 12.2, 5.2, wallMat); // south
    this.wall(-12.2, -5.2, -12.0, 5.2, wallMat); // west
    this.wall(12.0, -5.2, 12.2, 5.2, wallMat); // east

    // Divider walls with 1.4 m door gaps at z in [-0.7, 0.7]
    for (const dx of [-4, 4]) {
      this.wall(dx - 0.1, -5.2, dx + 0.1, -0.7, wallMat);
      this.wall(dx - 0.1, 0.7, dx + 0.1, 5.2, wallMat);
    }

    // Wainscot on the divider walls too (both faces), so no wall reads bare.
    const divWainsTex = wainscotTexture();
    divWainsTex.repeat.set(4, 1);
    const divWainsMat = new THREE.MeshStandardMaterial({
      map: divWainsTex, color: 0xffffff, roughness: 0.85, metalness: 0,
    });
    for (const dx of [-4, 4]) {
      for (const cz of [-2.95, 2.95]) {
        for (const ox of [-0.125, 0.125]) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 4.5), divWainsMat);
          m.position.set(dx + ox, 0.525, cz);
          m.receiveShadow = true;
          this.scene.add(m);
        }
      }
    }

    // Wainscot panels (dark brown, #51483E) along the outer walls, with a
    // tan rail on top — lower walls read as wood panelling, not flat beige.
    const wainsMat = new THREE.MeshStandardMaterial({
      map: wainscotTexture(), color: 0xffffff, roughness: 0.85, metalness: 0,
    });
    const wains = (w: number, d: number, x: number, z: number): void => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, d), wainsMat);
      m.position.set(x, 0.525, z);
      m.receiveShadow = true;
      this.scene.add(m);
    };
    wains(24.4, 0.05, 0, -4.96);
    wains(24.4, 0.05, 0, 4.96);
    wains(0.05, 10.4, -11.96, 0);
    wains(0.05, 10.4, 11.96, 0);

    // Window glows on the north wall (moonlight feel)
    const winMat = new THREE.MeshStandardMaterial({ color: 0x8fa8bd, emissive: 0x5a7288, emissiveIntensity: 0.7 });
    for (const wx of [-8, 0, 8]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), winMat);
      win.position.set(wx, 1.9, -4.98);
      this.scene.add(win);
      // Frame
      this.box(1.8, 0.08, 0.06, wx, 2.55, -4.95, this.mat(PALETTE.brown), { shadow: false });
      this.box(1.8, 0.08, 0.06, wx, 1.25, -4.95, this.mat(PALETTE.brown), { shadow: false });
    }

    // Wainscot rail (tan stripe) along the walls.
    const trimMat = this.mat(PALETTE.tan);
    this.box(24, 0.12, 0.06, 0, 1.0, -4.96, trimMat, { shadow: false });
    this.box(24, 0.12, 0.06, 0, 1.0, 4.96, trimMat, { shadow: false });
  }

  // ------------------------------------------------------------------ rooms
  private buildRooms(): void {
    // All furniture comes from the asset pipeline (FURNITURE_SLOTS):
    // procedural stylized models today, Meshy GLBs later, same slots.
    for (const slot of FURNITURE_SLOTS) {
      const { group } = this.assets.buildProcedural(slot);
      this.scene.add(group);
      this.slotGroups.set(slot.id, group);
      if (slot.collider) this.colliders.push(slot.collider);
      group.traverse((o) => {
        if (o.name === 'reel') this.reels.push(o);
      });
    }

    // Memory Archive pedestal (interactable, built in buildArchive).
    this.buildArchive(-6, -4.3);

    // Tape recorder — Puzzle 2 (Audio Investigation) on the coffee table,
    // offset from fragment M04 so their raycast hitboxes never overlap.
    this.buildTapeRecorder(2.3, 0.8, -1.5);

    // ---- Decor / polish (Week 2) ----
    // Baseboards along the outer walls.
    const trimMat = this.mat(PALETTE.brown);
    this.box(24, 0.14, 0.05, 0, 0.07, -4.97, trimMat, { shadow: false });
    this.box(24, 0.14, 0.05, 0, 0.07, 4.97, trimMat, { shadow: false });
    this.box(0.05, 0.14, 10, -11.97, 0.07, 0, trimMat, { shadow: false });
    this.box(0.05, 0.14, 10, 11.97, 0.07, 0, trimMat, { shadow: false });

    // Door frames around the two interior doorways.
    const frameMat = this.mat(PALETTE.tan);
    for (const dx of [-4, 4]) {
      this.box(0.26, 2.7, 0.1, dx, 1.35, -0.78, frameMat, { shadow: false });
      this.box(0.26, 2.7, 0.1, dx, 1.35, 0.78, frameMat, { shadow: false });
      this.box(0.26, 0.16, 1.66, dx, 2.72, 0, frameMat, { shadow: false });
    }

    // Picture frames (painted canvases) on the walls — clear of the windows.
    this.placePicture(-5.5, 1.95, -4.96, 0, 1);
    this.placePicture(2.2, 1.95, -4.96, 0, 2);
    this.placePicture(0, 1.95, 4.96, Math.PI, 3);
    this.placePicture(10.8, 1.95, 4.96, Math.PI, 0);

    // Moonlight shafts from the north windows — a single soft beam per
    // window (gradient alpha, no hard edges), plus cool pools on the floor.
    const shaftTex = shaftTexture();
    const shaftMat = new THREE.MeshBasicMaterial({
      map: shaftTex, color: 0x9fb4c8, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const moonPoolTex = lightPoolTexture('rgba(159,180,200,0.55)', 'rgba(159,180,200,0.12)');
    for (const wx of [-8, 0, 8]) {
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.4), shaftMat);
      shaft.position.set(wx, 1.15, -3.1);
      shaft.rotation.x = -0.55;
      this.scene.add(shaft);
      // Cool moonlight pool where the shaft lands on the floor.
      const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 3.6),
        new THREE.MeshBasicMaterial({
          map: moonPoolTex, transparent: true, opacity: 0.65,
          blending: THREE.AdditiveBlending, depthWrite: false,
        }),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.rotation.z = 0.35;
      pool.position.set(wx + 0.5, 0.025, -2.2);
      this.scene.add(pool);
    }

    // Warm light pools under the lamps — pools of lamplight on the floor.
    const warmPoolTex = lightPoolTexture('rgba(200,155,101,0.6)', 'rgba(200,155,101,0.14)');
    for (const [px, pz, size] of [[-8, 0, 5.2], [0, 0, 5.2], [8, 0, 5.2], [-9.5, -3.6, 3.4], [10.6, 3.6, 3.4]] as const) {
      const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({
          map: warmPoolTex, transparent: true, opacity: 0.55,
          blending: THREE.AdditiveBlending, depthWrite: false,
        }),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(px, 0.02, pz);
      this.scene.add(pool);
    }

    // Red-orange cracked-light glow on the Bedroom floor centre (ref 3).
    const redPool = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: lightPoolTexture('rgba(190,80,40,0.5)', 'rgba(190,80,40,0.1)'),
        transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }),
    );
    redPool.rotation.x = -Math.PI / 2;
    redPool.position.set(8, 0.03, 0.5);
    this.scene.add(redPool);

    // Rugs with a visible border pattern.
    this.rug(-8, 0, 3.2, 2.0, '#6b4f3a', '#8a6a48', '#5d4632');
    this.rug(0, -1.0, 3.4, 2.4, '#54606e', '#c89b65', '#47525f');
    this.rug(8.2, 0.4, 2.6, 1.8, '#6b4f3a', '#8a6a48', '#5d4632');
    // Second layered rug in the Bedroom (density pass): slate-blue under
    // the rocking chair, so the west-middle floor is no longer bare planks.
    this.rug(6.0, 1.2, 2.2, 1.6, '#54606e', '#c89b65', '#47525f');
  }

  private rug(x: number, z: number, w: number, d: number, base: string, border: string, inner: string): void {
    const mat = new THREE.MeshStandardMaterial({ map: rugTexture(base, border, inner), roughness: 0.95, metalness: 0 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.02, z);
    m.receiveShadow = true;
    this.scene.add(m);
  }

  private placePicture(x: number, y: number, z: number, rotationY: number, variant: number): void {
    const g = buildProceduralProp('pictureFrame', variant);
    g.position.set(x, y, z);
    g.rotation.y = rotationY;
    this.scene.add(g);
  }

  // ------------------------------------------------------------------ archive
  private buildArchive(x: number, z: number): void {
    const group = buildProceduralProp('pedestal');
    group.position.set(x, 0, z);
    this.scene.add(group);
    this.colliders.push({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.3, maxZ: z + 0.3 });
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 2.0, 1.6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hitbox.position.set(x, 1.0, z);
    this.scene.add(hitbox);
    this.interactables.push({
      id: 'archive',
      label: 'Memory Archive',
      object: hitbox,
      enabled: () => true,
      onInteract: () => this.onArchiveInteract?.(),
    });
  }

  /** Assigned by Game. */
  onArchiveInteract: (() => void) | null = null;

  // ------------------------------------------------------------------ tape recorder (Puzzle 2)
  private buildTapeRecorder(x: number, y: number, z: number): void {
    const group = buildProceduralProp('tapeRecorder');
    group.position.set(x, y, z);
    group.rotation.y = -0.35;
    this.scene.add(group);
    group.traverse((o) => {
      if (o.name === 'reel') this.reels.push(o);
    });
    // CC0 GLB upgrade (Poly Haven Boombox, see ASSETS-CC0.md): swap the
    // procedural recorder for the real model when it loads within budget;
    // otherwise the procedural one already in the scene stays.
    void this.upgradeTapeRecorderToGLB(group, x, y, z);
    // Compact hitbox (0.7 m) — the recorder sits 0.58 m from fragment M04
    // on the same table; a wide hitbox would swallow M04's raycast.
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.8, 0.7),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hitbox.position.set(x, 1.0, z);
    this.scene.add(hitbox);
    this.interactables.push({
      id: 'tape-recorder',
      label: 'Tape Recorder — two recordings',
      object: hitbox,
      enabled: () => true,
      onInteract: () => this.onTapeRecorderInteract?.(),
    });
  }

  /** Swap the procedural tape recorder for the CC0 Boombox GLB when it loads. */
  private async upgradeTapeRecorderToGLB(old: THREE.Group, x: number, y: number, z: number): Promise<void> {
    const slot: AssetSlot = {
      id: 'tape-recorder', room: 'Living Room', kind: 'tapeRecorder',
      position: [x, y, z], rotationY: -0.35, glb: 'assets/tape-recorder.glb',
    };
    const { group, report } = await this.assets.build(slot);
    if (report.source !== 'glb') {
      if (report.warnings.length > 0) console.warn(`[assets] ${report.warnings.join(' | ')}`);
      return; // keep the procedural recorder already in the scene
    }
    // Drop the procedural reels from the spin list, then swap the model.
    const keep = this.reels.filter((r) => {
      let p: THREE.Object3D | null = r;
      while (p) {
        if (p === old) return false;
        p = p.parent;
      }
      return true;
    });
    this.reels.splice(0, this.reels.length, ...keep);
    this.scene.remove(old);
    this.scene.add(group);
  }

  /** Assigned by Game. */
  onTapeRecorderInteract: (() => void) | null = null;

  // ------------------------------------------------------------------ fragments
  private buildFragments(): void {
    const glowMat = this.mat(PALETTE.tan, { emissive: PALETTE.tan, emissiveIntensity: 1.3 });
    for (const frag of FRAGMENTS) {
      const group = new THREE.Group();
      group.position.set(frag.position[0], frag.position[1], frag.position[2]);
      // Placeholder look: a small glowing item. Photo/letter = flat box, cassette = cylinder.
      let mesh: THREE.Mesh;
      if (frag.id === 'M04') {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10), glowMat);
        mesh.rotation.z = Math.PI / 2;
      } else {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.22), glowMat);
        mesh.rotation.y = 0.4;
      }
      mesh.castShadow = true;
      group.add(mesh);
      // Invisible generous hitbox for raycasting. Tall (0.1–1.9 m) so a
      // level eye-height ray from the player can hit floor- and table-level items.
      const hitbox = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.8, 0.9),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
      );
      hitbox.position.set(frag.position[0], 1.0, frag.position[2]);
      this.scene.add(hitbox);
      this.scene.add(group);
      this.fragmentMeshes.set(frag.id, group);
      this.interactables.push({
        id: `fragment-${frag.id}`,
        label: `${frag.name} — ${frag.id}`,
        object: hitbox,
        enabled: () => !this.fragmentCollected.has(frag.id),
        onInteract: () => this.onFragmentInteract?.(frag),
      });
    }
  }

  readonly fragmentCollected = new Set<string>();
  /** Assigned by Game. */
  onFragmentInteract: ((frag: FragmentDef) => void) | null = null;

  markFragmentCollected(id: string): void {
    this.fragmentCollected.add(id);
    const g = this.fragmentMeshes.get(id);
    if (g) g.visible = false;
    const it = this.interactables.find((i) => i.id === `fragment-${id}`);
    if (it) {
      it.object.visible = false;
    }
  }

  // ------------------------------------------------------------------ doors
  private buildDoors(): Record<DoorId, Door> {
    const mkDoor = (id: DoorId, x: number, locked: boolean, lockedMessage: string): Door => {
      const geo = new THREE.BoxGeometry(0.14, 2.6, 1.36);
      const mesh = new THREE.Mesh(geo, this.mat(PALETTE.slate));
      mesh.position.set(x, 1.3, 0);
      mesh.castShadow = true;
      // Pivot at the hinge (z = -0.68 edge).
      const pivot = new THREE.Group();
      pivot.position.set(x, 0, -0.68);
      mesh.position.set(0, 1.3, 0.68);
      pivot.add(mesh);
      this.scene.add(pivot);
      const collider: AABB = { minX: x - 0.12, maxX: x + 0.12, minZ: -0.7, maxZ: 0.7 };
      this.colliders.push(collider);
      // Handle — at proper handle height, near the free edge.
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), this.mat(PALETTE.tan, { emissive: PALETTE.tan, emissiveIntensity: 0.4 }));
      knob.position.set(0.12, -0.25, 0.55);
      mesh.add(knob);
      // X-braced timber (ref 1): diagonal cross braces + mid rail on both faces.
      const braceMat = this.mat(PALETTE.woodDark);
      for (const sx of [-1, 1]) {
        for (const [s, xoff] of [[-1, 0.082], [1, 0.112]] as const) {
          const brace = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.3, 0.13), braceMat);
          brace.position.set(sx * xoff, 0, 0);
          brace.rotation.x = s * 0.48;
          brace.castShadow = true;
          mesh.add(brace);
        }
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 1.3), braceMat);
        rail.position.set(sx * 0.082, 0, 0);
        rail.castShadow = true;
        mesh.add(rail);
      }
      return {
        id,
        mesh: pivot as unknown as THREE.Mesh,
        collider,
        locked,
        lockedMessage,
        open: false,
        opening: false,
        angle: 0,
      };
    };
    const livingRoom = mkDoor('livingRoom', -4, true, 'Locked — restore the memory first. (Use the Memory Archive.)');
    const bedroom = mkDoor('bedroom', 4, true, 'Locked — the truth waits. (Chapter 3 arrives in Week 3.)');
    // Door interactables (raycast against the visible door mesh).
    for (const door of [livingRoom, bedroom]) {
      this.interactables.push({
        id: `door-${door.id}`,
        label: door.id === 'livingRoom' ? 'Door — Living Room' : 'Door — Bedroom',
        object: door.mesh,
        enabled: () => !door.open,
        onInteract: () => this.onDoorInteract?.(door),
      });
    }
    return { livingRoom, bedroom };
  }

  /** Assigned by Game. */
  onDoorInteract: ((door: Door) => void) | null = null;

  openDoor(door: Door): void {
    if (door.open || door.opening) return;
    door.opening = true;
    door.locked = false;
    // Remove the collider immediately so the player can walk through as it swings.
    const i = this.colliders.indexOf(door.collider);
    if (i >= 0) this.colliders.splice(i, 1);
  }

  // ------------------------------------------------------------------ dust + update
  private buildDust(): void {
    // Room-wide dust, denser and brighter than before.
    const count = 650;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -12 + Math.random() * 24;
      pos[i * 3 + 1] = 0.2 + Math.random() * 2.8;
      pos[i * 3 + 2] = -5 + Math.random() * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffe6b0, size: 0.022, transparent: true, opacity: 0.55 });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);

    // Shaft dust: concentrated inside the three moonlight shafts so the
    // light beams themselves are visible.
    const shaftCount = 200;
    const spos = new Float32Array(shaftCount * 3);
    for (let i = 0; i < shaftCount; i++) {
      const wx = [-8, 0, 8][i % 3];
      spos[i * 3] = wx + (Math.random() - 0.5) * 1.7;
      spos[i * 3 + 1] = 0.2 + Math.random() * 2.8;
      spos[i * 3 + 2] = -4.8 + Math.random() * 3.6;
    }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const smat = new THREE.PointsMaterial({ color: 0xcfe0f0, size: 0.03, transparent: true, opacity: 0.6 });
    const shaftDust = new THREE.Points(sgeo, smat);
    shaftDust.name = 'shaft-dust';
    this.scene.add(shaftDust);
  }

  update(dt: number): void {
    this.clock += dt;
    // Doors swing open.
    for (const door of Object.values(this.doors)) {
      if (door.opening && door.angle < 1.85) {
        door.angle = Math.min(1.85, door.angle + dt * 2.4);
        door.mesh.rotation.y = -door.angle;
        if (door.angle >= 1.85) {
          door.opening = false;
          door.open = true;
        }
      }
    }
    // Fragment bob + slow spin (only uncollected).
    for (const [id, g] of this.fragmentMeshes) {
      if (this.fragmentCollected.has(id)) continue;
      g.position.y = FRAGMENTS.find((f) => f.id === id)!.position[1] + Math.sin(this.clock * 1.6 + id.charCodeAt(1)) * 0.05;
      g.rotation.y += dt * 0.5;
    }
    // Dust drift + tape reels spin.
    if (this.dust) {
      this.dust.rotation.y = this.clock * 0.004;
      this.dust.position.y = Math.sin(this.clock * 0.12) * 0.08;
    }
    for (const reel of this.reels) {
      reel.rotation.y += dt * 1.2;
    }
  }
}
