// Minimal GLB inspector: triangles, bounding box (POSITION accessor min/max),
// embedded image dimensions, file size. No dependencies — parses the GLB
// JSON + BIN chunks directly.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
const buf = readFileSync(file);
if (buf.toString('ascii', 0, 4) !== 'glTF') {
  console.error('not a GLB file');
  process.exit(1);
}
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));

let triangles = 0;
let min = [Infinity, Infinity, Infinity];
let max = [-Infinity, -Infinity, -Infinity];

function accMinMax(accIdx) {
  const acc = json.accessors[accIdx];
  if (!acc || !acc.min || !acc.max) return;
  for (let i = 0; i < 3; i++) {
    min[i] = Math.min(min[i], acc.min[i]);
    max[i] = Math.max(max[i], acc.max[i]);
  }
}

for (const mesh of json.meshes ?? []) {
  for (const prim of mesh.primitives ?? []) {
    const posAcc = json.accessors[prim.attributes.POSITION];
    const count = posAcc?.count ?? 0;
    if (prim.indices !== undefined) {
      const idxAcc = json.accessors[prim.indices];
      triangles += Math.floor((idxAcc?.count ?? 0) / 3);
    } else {
      triangles += Math.floor(count / 3);
    }
    accMinMax(prim.attributes.POSITION);
  }
}

// Embedded images: read PNG/JPEG headers for dimensions.
const images = [];
for (const img of json.images ?? []) {
  let dim = 'external?';
  if (img.bufferView !== undefined) {
    const bv = json.bufferViews[img.bufferView];
    // BIN chunk starts after header(12) + JSON chunk header(8) + jsonLen
    const binStart = 20 + jsonLen + 8;
    const off = binStart + (bv.byteOffset ?? 0);
    const slice = buf.subarray(off, off + 32);
    if (slice[0] === 0x89 && slice[1] === 0x50) {
      // PNG: width/height at bytes 16..24
      dim = `${slice.readUInt32BE(16)}x${slice.readUInt32BE(20)} png`;
    } else if (slice[0] === 0xff && slice[1] === 0xd8) {
      dim = 'jpeg (dims not parsed)';
    } else {
      dim = `unknown magic ${slice[0].toString(16)} ${slice[1].toString(16)}`;
    }
  } else if (img.uri) {
    dim = `uri: ${img.uri.slice(0, 60)}`;
  }
  images.push(dim);
}

const size = max.map((v, i) => (v - min[i]).toFixed(2));
console.log(JSON.stringify({
  file,
  bytes: buf.length,
  meshes: (json.meshes ?? []).length,
  nodes: (json.nodes ?? []).length,
  triangles,
  bboxMin: min.map((v) => +v.toFixed(3)),
  bboxMax: max.map((v) => +v.toFixed(3)),
  sizeMeters: size,
  images,
  materials: (json.materials ?? []).length,
}, null, 2));
