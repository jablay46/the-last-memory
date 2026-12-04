// Asset pipeline — GLB loading + validation + procedural fallback.
//
// HOW IT WORKS
//   Every piece of furniture/decor is an AssetSlot. The manifest names a
//   GLB (path under /assets/) when one exists; otherwise glb is null
//   and the slot builds a procedural stylized model through the same
//   pipeline. Swapping in a real GLB later = one manifest line, no
//   code change (the tape recorder is the one exception: it is built
//   directly in World.buildTapeRecorder, with its own async upgrade).
//
// VALIDATION (budgets from PLAN.md: polygon / texture / file-size checks)
//   A GLB is accepted only if file size, triangle count and largest texture
//   are all within budget. Anything else -> warning + procedural fallback,
//   never a crash and never a broken room.
//
// GLB STATUS: the 5 hero props are CC0 models (see ASSETS-CC0.md) —
// 4 from 3DAssets.dev, the tape recorder is Poly Haven's Boombox.
// All other slots are procedural for now.

import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { buildProceduralProp, type PropKind } from './props';

export type { PropKind };

export interface AssetBudget {
  /** Max triangles per asset. */
  maxTriangles: number;
  /** Max texture dimension (px) per asset. */
  maxTexturePx: number;
  /** Max file size (KB) per asset. */
  maxFileKB: number;
}

export const DEFAULT_BUDGET: AssetBudget = {
  maxTriangles: 50000,
  maxTexturePx: 1024,
  maxFileKB: 8192,
};

export interface AssetSlot {
  id: string;
  room: 'Entrance' | 'Living Room' | 'Bedroom';
  kind: PropKind;
  /** World position of the prop's feet. */
  position: [number, number, number];
  rotationY?: number;
  /** Painting variant for pictureFrame slots (paintingTexture variant). */
  variant?: number;
  /** Meshy GLB under /assets/ (e.g. 'assets/sofa.glb'). null = procedural. */
  glb: string | null;
  budget?: Partial<AssetBudget>;
  /** World-space AABB collider while the prop stands (null = no collider). */
  collider?: { minX: number; maxX: number; minZ: number; maxZ: number } | null;
}

export interface AssetReport {
  slotId: string;
  source: 'glb' | 'procedural';
  triangles: number;
  fileKB: number | null;
  withinBudget: boolean;
  warnings: string[];
}

/** Count triangles + largest texture dimension of a loaded GLTF scene. */
export function inspectGLTF(gltf: GLTF): { triangles: number; maxTexturePx: number } {
  let triangles = 0;
  let maxTexturePx = 0;
  gltf.scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const geo = mesh.geometry as THREE.BufferGeometry;
      const index = geo.getIndex();
      const pos = geo.getAttribute('position');
      triangles += index ? index.count / 3 : pos ? pos.count / 3 : 0;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat) {
        for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'] as const) {
          const tex = mat[key] as THREE.Texture | null | undefined;
          const img = tex?.image as { width?: number; height?: number } | undefined;
          if (img?.width && img?.height) {
            maxTexturePx = Math.max(maxTexturePx, img.width, img.height);
          }
        }
      }
    }
  });
  return { triangles, maxTexturePx };
}

export function checkBudget(
  fileKB: number,
  triangles: number,
  maxTexturePx: number,
  budget: AssetBudget,
): string[] {
  const warnings: string[] = [];
  if (fileKB > budget.maxFileKB) warnings.push(`file ${fileKB} KB > ${budget.maxFileKB} KB budget`);
  if (triangles > budget.maxTriangles) warnings.push(`triangles ${Math.round(triangles)} > ${budget.maxTriangles} budget`);
  if (maxTexturePx > budget.maxTexturePx) warnings.push(`texture ${maxTexturePx}px > ${budget.maxTexturePx}px budget`);
  return warnings;
}

export class AssetManager {
  private loader = new GLTFLoader();
  private reports: AssetReport[] = [];

  getReports(): AssetReport[] {
    return [...this.reports];
  }

  /** Procedural build (synchronous) — what the game uses for every slot today. */
  buildProcedural(slot: AssetSlot): { group: THREE.Group; report: AssetReport } {
    const group = buildProceduralProp(slot.kind, slot.variant ?? 1);
    group.position.set(slot.position[0], slot.position[1], slot.position[2]);
    group.rotation.y = slot.rotationY ?? 0;
    const triangles = countTriangles(group);
    const report: AssetReport = {
      slotId: slot.id,
      source: 'procedural',
      triangles,
      fileKB: null,
      withinBudget: triangles <= (slot.budget?.maxTriangles ?? DEFAULT_BUDGET.maxTriangles),
      warnings: [],
    };
    this.reports.push(report);
    return { group, report };
  }

  /**
   * Full pipeline: if the slot names a GLB, fetch + parse + validate it;
   * accept it only when it is within budget, otherwise fall back to the
   * procedural model. Returns the group to place in the scene.
   */
  async build(slot: AssetSlot): Promise<{ group: THREE.Group; report: AssetReport }> {
    if (!slot.glb) return this.buildProcedural(slot);
    const budget: AssetBudget = { ...DEFAULT_BUDGET, ...slot.budget };
    try {
      const res = await fetch(slot.glb);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      const fileKB = Math.round(buf.byteLength / 1024);
      const gltf = await this.loader.parseAsync(buf, '');
      const { triangles, maxTexturePx } = inspectGLTF(gltf);
      const warnings = checkBudget(fileKB, triangles, maxTexturePx, budget);
      if (warnings.length > 0) {
        const { group, report } = this.buildProcedural(slot);
        report.warnings = [`GLB rejected (${slot.glb}): ${warnings.join('; ')} — procedural fallback`];
        report.withinBudget = false;
        return { group, report };
      }
      const group = gltf.scene;
      group.position.set(slot.position[0], slot.position[1], slot.position[2]);
      group.rotation.y = slot.rotationY ?? 0;
      group.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          (o as THREE.Mesh).castShadow = true;
          (o as THREE.Mesh).receiveShadow = true;
        }
      });
      const report: AssetReport = { slotId: slot.id, source: 'glb', triangles, fileKB, withinBudget: true, warnings: [] };
      this.reports.push(report);
      return { group, report };
    } catch (err) {
      const { group, report } = this.buildProcedural(slot);
      report.warnings = [`GLB load failed (${slot.glb}): ${err instanceof Error ? err.message : String(err)} — procedural fallback`];
      return { group, report };
    }
  }
}

export function countTriangles(root: THREE.Object3D): number {
  let total = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const geo = (obj as THREE.Mesh).geometry as THREE.BufferGeometry;
      const index = geo.getIndex();
      const pos = geo.getAttribute('position');
      total += index ? index.count / 3 : pos ? pos.count / 3 : 0;
    }
  });
  return Math.round(total);
}
