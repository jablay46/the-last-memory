// Decode EXT_meshopt_compression bufferViews in a GLB into plain buffers.
// Usage: node tools/decode-meshopt.mjs <input.glb> <output.glb>
//   Rebuilds the BIN chunk: every bufferView is copied verbatim, except
//   meshopt-compressed ones, which are replaced by their decoded bytes.
//   JSON is updated (new byteOffsets, extensions removed). Everything else
//   (accessors, images, materials, KHR_mesh_quantization) is untouched.
//   Needed because the game's GLTFLoader runs without a MeshoptDecoder.
//
//   The VibeGamer boombox stores geometry in a SECOND, virtual buffer
//   (buffers[1], byteLength 228348, EXT_meshopt_compression fallback:true)
//   whose bufferViews point at buffer 1 while the compressed bytes live in
//   buffer 0. A plain decode is not enough: the views must be re-pointed
//   at buffer 0 and buffer 1 deleted, otherwise the loader tries to fetch
//   a buffer that has no data in the file ("Invalid typed array length").
//   So this script merges everything into a single-buffer GLB.
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node tools/decode-meshopt.mjs <input.glb> <output.glb>');
  process.exit(2);
}

await MeshoptDecoder.ready;
const buf = readFileSync(input);
if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB');
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString());
const binStart = 20 + jsonLen + 8; // after JSON chunk header
const bin = buf.subarray(binStart);

let decodedCount = 0;
const parts = []; // {view, data}
let offset = 0;
for (const view of json.bufferViews) {
  let data;
  const ext = view.extensions?.EXT_meshopt_compression;
  if (ext) {
    const src = bin.subarray(ext.byteOffset, ext.byteOffset + ext.byteLength);
    data = new Uint8Array(view.byteLength);
    MeshoptDecoder.decodeGltfBuffer(data, ext.count, ext.byteStride, src, ext.mode, ext.filter);
    decodedCount++;
    delete view.extensions;
  } else {
    data = bin.subarray(view.byteOffset, view.byteOffset + view.byteLength);
  }
  if (offset % 4) offset += 4 - (offset % 4);
  view.byteOffset = offset;
  // Merge every view into buffer 0 (the BIN chunk). Views that pointed at
  // the virtual meshopt buffer (buffer 1) now point at the real data.
  view.buffer = 0;
  parts.push({ view, data });
  offset += data.byteLength;
}
if (json.extensionsUsed) {
  json.extensionsUsed = json.extensionsUsed.filter((e) => e !== 'EXT_meshopt_compression');
}
if (json.extensionsRequired) {
  json.extensionsRequired = json.extensionsRequired.filter((e) => e !== 'EXT_meshopt_compression');
}
// Single buffer now: the rebuilt BIN chunk. Drop the virtual meshopt one.
json.buffers = [{ byteLength: offset }];
const newBin = Buffer.alloc(offset);
for (const { view, data } of parts) newBin.set(data, view.byteOffset);

const jsonBytes = Buffer.from(JSON.stringify(json));
const jsonPadded = Buffer.alloc(Math.ceil(jsonBytes.length / 4) * 4, 0x20);
jsonBytes.copy(jsonPadded);
const binPadded = Buffer.alloc(Math.ceil(newBin.length / 4) * 4);
newBin.copy(binPadded);
const total = 12 + 8 + jsonPadded.length + 8 + binPadded.length;
const out = Buffer.alloc(total);
out.writeUInt32LE(0x46546c67, 0);
out.writeUInt32LE(2, 4);
out.writeUInt32LE(total, 8);
out.writeUInt32LE(jsonPadded.length, 12);
out.writeUInt32LE(0x4e4f534a, 16);
jsonPadded.copy(out, 20);
const binOff = 20 + jsonPadded.length;
out.writeUInt32LE(binPadded.length, binOff);
out.writeUInt32LE(0x004e4942, binOff + 4);
binPadded.copy(out, binOff + 8);
writeFileSync(output, out);
console.log(`decoded ${decodedCount} meshopt bufferViews; ${input} ${buf.length} B -> ${output} ${out.length} B`);
