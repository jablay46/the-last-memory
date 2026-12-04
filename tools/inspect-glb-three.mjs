// Measure a GLB exactly the way the game sees it: parse with the project's
// own three.js GLTFLoader, then report triangles + world bounding box.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const file = process.argv[2];
const buf = readFileSync(file);
const loader = new GLTFLoader();
const gltf = await loader.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
const box = new THREE.Box3();
let triangles = 0;
let meshes = 0;
const materials = new Set();
gltf.scene.traverse((o) => {
  if (o.isMesh) {
    meshes++;
    const geo = o.geometry;
    const idx = geo.getIndex();
    const pos = geo.getAttribute('position');
    triangles += idx ? idx.count / 3 : pos.count / 3;
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => materials.add(m.name || m.type));
    geo.computeBoundingBox();
    const b = geo.boundingBox.clone().applyMatrix4(o.matrixWorld);
    box.union(b);
  }
});
gltf.scene.updateMatrixWorld(true);
const box2 = new THREE.Box3().setFromObject(gltf.scene);
const size = box2.getSize(new THREE.Vector3());
console.log(JSON.stringify({
  file,
  bytes: buf.length,
  meshes,
  triangles: Math.round(triangles),
  bboxMin: box2.min.toArray().map((v) => +v.toFixed(3)),
  bboxMax: box2.max.toArray().map((v) => +v.toFixed(3)),
  sizeMeters: size.toArray().map((v) => +v.toFixed(3)),
  materials: [...materials],
}, null, 2));
