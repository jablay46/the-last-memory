import * as THREE from 'three';
import { FRAGMENTS, type FragmentDef } from './fragments';

// Palette (plan): #C89B65 / #647C8E / #51483E / #DDD5C5
export const PALETTE = {
  tan: 0xc89b65,
  slate: 0x647c8e,
  brown: 0x51483e,
  cream: 0xddd5c5,
  dark: 0x241c15,
};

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

export class World {
  readonly scene = new THREE.Scene();
  readonly colliders: AABB[] = [];
  readonly interactables: Interactable[] = [];
  readonly doors: Record<DoorId, Door>;
  readonly fragmentMeshes = new Map<string, THREE.Group>();
  private dust: THREE.Points | null = null;
  private clock = 0;

  constructor() {
    this.scene.background = new THREE.Color(0x14100c);
    this.scene.fog = new THREE.FogExp2(0x14100c, 0.018);
    this.buildLights();
    this.buildShell();
    this.buildRooms();
    this.buildFragments();
    this.doors = this.buildDoors();
    this.buildDust();
  }

  // ------------------------------------------------------------------ lights
  private buildLights(): void {
    const hemi = new THREE.HemisphereLight(0xddd5c5, 0x51483e, 0.55);
    this.scene.add(hemi);

    const moon = new THREE.DirectionalLight(0x9fb4c8, 0.7);
    moon.position.set(6, 9, -8);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -14;
    moon.shadow.camera.right = 14;
    moon.shadow.camera.top = 10;
    moon.shadow.camera.bottom = -10;
    this.scene.add(moon);

    const lamp = (x: number, z: number, color: number): void => {
      const p = new THREE.PointLight(color, 14, 11, 1.6);
      p.position.set(x, 2.8, z);
      this.scene.add(p);
    };
    lamp(-8, 0, 0xc89b65); // Entrance
    lamp(0, 0, 0xc89b65); // Living Room
    lamp(8, 0, 0x647c8e); // Bedroom, colder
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
    const wallMat = this.mat(PALETTE.cream);
    const floorMat = this.mat(0x3d332a);
    const ceilMat = this.mat(0x2a211a);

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

    // Wainscot trim along the walls (tan stripe)
    const trimMat = this.mat(PALETTE.tan);
    this.box(24, 0.12, 0.06, 0, 1.0, -4.96, trimMat, { shadow: false });
    this.box(24, 0.12, 0.06, 0, 1.0, 4.96, trimMat, { shadow: false });
  }

  // ------------------------------------------------------------------ rooms
  private buildRooms(): void {
    const wood = this.mat(PALETTE.brown);
    const tan = this.mat(PALETTE.tan);
    const slate = this.mat(PALETTE.slate);
    const cream = this.mat(PALETTE.cream);

    // ---- Entrance (x -12..-4)
    // Console table under M01
    this.box(1.6, 0.08, 0.6, -9.5, 0.95, -3.6, wood, { collide: true });
    this.box(0.08, 0.95, 0.08, -10.2, 0.48, -3.85, wood, {});
    this.box(0.08, 0.95, 0.08, -8.8, 0.48, -3.85, wood, {});
    this.box(0.08, 0.95, 0.08, -10.2, 0.48, -3.35, wood, {});
    this.box(0.08, 0.95, 0.08, -8.8, 0.48, -3.35, wood, {});
    // Coat rack
    this.box(0.1, 1.9, 0.1, -11.3, 0.95, 3.8, wood, { collide: true });
    this.box(0.5, 0.08, 0.5, -11.3, 1.9, 3.8, tan, {});
    // Rug
    this.box(3.2, 0.03, 2.0, -8, 0.015, 0, this.mat(0x6b4f3a), { shadow: false });
    // Memory Archive pedestal (interactable, built in buildDoors section? no — here)
    this.buildArchive(-6, -4.3);

    // ---- Living Room (x -4..4)
    // Sofa
    this.box(2.4, 0.5, 0.9, -1.5, 0.45, -4.3, slate, { collide: true });
    this.box(2.4, 0.7, 0.25, -1.5, 0.75, -4.75, slate, { collide: true });
    this.box(0.25, 0.7, 0.9, -2.6, 0.6, -4.3, slate, {});
    this.box(0.25, 0.7, 0.9, -0.4, 0.6, -4.3, slate, {});
    // Coffee table (M04 sits here)
    this.box(1.6, 0.08, 0.9, 1.8, 0.78, -1.2, wood, { collide: true });
    this.box(0.08, 0.78, 0.08, 1.1, 0.39, -1.55, wood, {});
    this.box(0.08, 0.78, 0.08, 2.5, 0.39, -1.55, wood, {});
    this.box(0.08, 0.78, 0.08, 1.1, 0.39, -0.85, wood, {});
    this.box(0.08, 0.78, 0.08, 2.5, 0.39, -0.85, wood, {});
    // Shelf (M03 sits on it)
    this.box(1.8, 0.06, 0.4, -1.5, 1.4, -4.8, wood, {});
    this.box(1.8, 0.06, 0.4, -1.5, 1.9, -4.8, wood, {});
    // Fireplace blockout on east side of living room
    this.box(0.5, 1.6, 1.6, 3.7, 0.8, -4.2, this.mat(0x4a3f35), { collide: true });
    this.box(0.7, 0.12, 1.9, 3.7, 1.65, -4.2, tan, {});
    // Floor lamp
    this.box(0.08, 1.7, 0.08, 3.4, 0.85, 4.2, wood, { collide: true });
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.35, 12, 1, true), this.mat(PALETTE.tan, { emissive: PALETTE.tan, emissiveIntensity: 0.55 }));
    lampShade.position.set(3.4, 1.85, 4.2);
    this.scene.add(lampShade);
    // Rug
    this.box(3.4, 0.03, 2.4, 0, 0.015, -1.0, this.mat(0x54606e), { shadow: false });
    // Armchair
    this.box(0.9, 0.5, 0.9, 3.0, 0.45, -3.2, cream, { collide: true });
    this.box(0.9, 0.7, 0.25, 3.0, 0.75, -3.6, cream, { collide: true });

    // ---- Bedroom (x 4..12)
    // Bed (M05 sits here)
    this.box(1.8, 0.4, 2.4, 8.2, 0.35, -2.8, wood, { collide: true });
    this.box(1.8, 0.9, 0.2, 8.2, 0.6, -4.05, wood, { collide: true });
    const mattress = this.box(1.7, 0.22, 2.3, 8.2, 0.66, -2.8, cream, {});
    mattress.receiveShadow = true;
    const pillow = this.box(1.4, 0.14, 0.5, 8.2, 0.8, -3.7, this.mat(0xe8e0cc), {});
    void pillow;
    // Wardrobe
    this.box(1.6, 2.3, 0.6, 11.3, 1.15, -3.5, wood, { collide: true });
    this.box(0.05, 1.9, 0.04, 11.3, 1.15, -3.18, tan, {});
    // Nightstand (M06 sits here)
    this.box(0.6, 0.7, 0.5, 10.6, 0.35, 3.6, wood, { collide: true });
    // Desk
    this.box(1.4, 0.08, 0.7, 5.2, 0.78, 4.2, wood, { collide: true });
    this.box(0.08, 0.78, 0.08, 4.6, 0.39, 3.95, wood, {});
    this.box(0.08, 0.78, 0.08, 5.8, 0.39, 3.95, wood, {});
    // Rug
    this.box(2.6, 0.03, 1.8, 8.2, 0.015, 0.4, this.mat(0x6b4f3a), { shadow: false });
  }

  // ------------------------------------------------------------------ archive
  private buildArchive(x: number, z: number): void {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const wood = this.mat(PALETTE.brown);
    const slate = this.mat(PALETTE.slate);
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.6), wood);
    pedestal.position.y = 0.55;
    pedestal.castShadow = true;
    group.add(pedestal);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.5, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0e1a22, emissive: 0x647c8e, emissiveIntensity: 1.4 }),
    );
    screen.position.set(0, 1.35, 0.1);
    screen.rotation.x = -0.25;
    group.add(screen);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.1), slate);
    slot.position.set(0, 1.12, 0.28);
    group.add(slot);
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
      // Handle
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), this.mat(PALETTE.tan, { emissive: PALETTE.tan, emissiveIntensity: 0.4 }));
      knob.position.set(0.12, 1.05, 1.15);
      mesh.add(knob);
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
    const count = 220;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -12 + Math.random() * 24;
      pos[i * 3 + 1] = 0.2 + Math.random() * 2.8;
      pos[i * 3 + 2] = -5 + Math.random() * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xddd5c5, size: 0.02, transparent: true, opacity: 0.55 });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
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
    // Dust drift.
    if (this.dust) {
      this.dust.rotation.y = this.clock * 0.004;
      this.dust.position.y = Math.sin(this.clock * 0.12) * 0.08;
    }
  }
}
