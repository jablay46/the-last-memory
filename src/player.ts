import * as THREE from 'three';
import type { AABB } from './world';

const EYE_HEIGHT = 1.65;
const RADIUS = 0.35;
const WALK_SPEED = 3.4;
const SPRINT_SPEED = 5.4;

/** First-person controller: WASD + mouse look (Pointer Lock) + Shift sprint. */
export class Player {
  readonly camera: THREE.PerspectiveCamera;
  yaw = 0;
  pitch = 0;
  sensitivity = 1;
  private velocity = new THREE.Vector3();
  private keys = new Set<string>();
  private flashlight: THREE.SpotLight;
  flashlightOn = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.rotation.order = 'YXZ';
    this.camera.position.set(-10.5, EYE_HEIGHT, 2.5);
    this.yaw = -Math.PI / 2; // face east, into the house
    this.camera.rotation.y = this.yaw;

    this.flashlight = new THREE.SpotLight(0xffe6b0, 0, 14, 0.55, 0.45, 1.2);
    this.flashlight.position.set(0, 0, 0);
    this.camera.add(this.flashlight);
    this.flashlight.target.position.set(0, -0.15, -1);
    this.camera.add(this.flashlight.target);

    window.addEventListener('keydown', (e) => this.keys.add(e.code));
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    });
    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement !== this.canvas) return;
      this.yaw -= e.movementX * 0.0021 * this.sensitivity;
      this.pitch -= e.movementY * 0.0021 * this.sensitivity;
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));
    });
  }

  get sprinting(): boolean {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  toggleFlashlight(): boolean {
    this.flashlightOn = !this.flashlightOn;
    this.flashlight.intensity = this.flashlightOn ? 32 : 0;
    return this.flashlightOn;
  }

  requestLock(): void {
    try {
      // Chrome returns a Promise that rejects when lock is unavailable
      // (headless, iframe, user gesture missing) — never let that break the game.
      const p = this.canvas.requestPointerLock() as unknown;
      if (p instanceof Promise) p.catch(() => undefined);
    } catch {
      // Pointer lock unsupported — keyboard play still works.
    }
  }

  get locked(): boolean {
    return document.pointerLockElement === this.canvas;
  }

  update(dt: number, colliders: AABB[]): void {
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    const speed = this.sprinting ? SPRINT_SPEED : WALK_SPEED;
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const wish = new THREE.Vector3();
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) wish.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) wish.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) wish.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) wish.sub(right);
    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);

    // Smooth acceleration.
    this.velocity.x += (wish.x - this.velocity.x) * Math.min(1, dt * 12);
    this.velocity.z += (wish.z - this.velocity.z) * Math.min(1, dt * 12);

    // Move per axis with circle-vs-AABB collision.
    const p = this.camera.position;
    const nextX = p.x + this.velocity.x * dt;
    if (!this.collides(nextX, p.z, colliders)) p.x = nextX;
    const nextZ = p.z + this.velocity.z * dt;
    if (!this.collides(p.x, nextZ, colliders)) p.z = nextZ;
    p.y = EYE_HEIGHT;
  }

  private collides(x: number, z: number, colliders: AABB[]): boolean {
    for (const c of colliders) {
      if (
        x + RADIUS > c.minX && x - RADIUS < c.maxX &&
        z + RADIUS > c.minZ && z - RADIUS < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  /** Move the player instantly (used by tests/debugging and respawns). */
  teleport(x: number, z: number, yaw: number): void {
    this.camera.position.set(x, EYE_HEIGHT, z);
    this.yaw = yaw;
    this.pitch = 0;
    this.velocity.set(0, 0, 0);
  }

  /** Spawn point for Chapter 1. */
  resetToSpawn(): void {
    this.camera.position.set(-10.5, EYE_HEIGHT, 2.5);
    this.yaw = -Math.PI / 2;
    this.pitch = 0;
    this.velocity.set(0, 0, 0);
  }
}
