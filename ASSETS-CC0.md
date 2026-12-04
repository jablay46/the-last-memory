# CC0 3D assets in the game (2026-12-04)

Meshy GLB downloads turned out paywalled on the free tier, so the 5 hero
props are free CC0 models instead. All five are public domain (CC0 1.0) —
commercial use allowed, no attribution required. Verified on each source's
own page before downloading. The Meshy models (sofa, bookshelf, bed,
wardrobe, tape recorder) still sit in the Meshy workspace library if the
user ever upgrades and wants them swapped in — the pipeline takes a GLB
per slot, so that is a one-line change each.

## The 5 wired-in props

| File | Model | Source | Licence (as stated on the source page) | Size | Triangles | Max texture |
|---|---|---|---|---|---|---|
| `public/assets/sofa.glb` | Sofa Two Seat (3DAssets id 38777) | https://3dassets.dev/assets/bedroom-and-living-room-furniture-sofa-two-seat-904fa140 | CC0 1.0 Universal, "no attribution required" (pack page: "Licence: CC0 1.0 Universal") | 95,752 B | 2,360 | none (flat materials) |
| `public/assets/bookshelf.glb` | Bookcase 5 Shelf (3DAssets id 38810) | https://3dassets.dev/assets/bedroom-and-living-room-furniture-bookcase-5-shelf-8af13000 | CC0 1.0 Universal | 205,540 B | 4,760 | none (flat materials) |
| `public/assets/bed.glb` | Double Bed Upholstered (3DAssets id 38770) | https://3dassets.dev/assets/bedroom-and-living-room-furniture-double-bed-upholster-4c7d1e0e | CC0 1.0 Universal | 81,620 B | 1,944 | none (flat materials) |
| `public/assets/wardrobe.glb` | Wardrobe 2 Door (3DAssets id 38805) | https://3dassets.dev/assets/bedroom-and-living-room-furniture-wardrobe-2-door-de288b64 | CC0 1.0 Universal | 41,188 B | 1,040 | none (flat materials) |
| `public/assets/tape-recorder.glb` | Boombox, by Thomas Paul Mouilleron (Poly Haven) | https://polyhaven.com/a/boombox — file is VibeGamer's re-compressed single-GLB build of the same model: https://cdn.vibegamer.io/assets/boombox-polyhaven/7524c25e17/boombox-polyhaven.glb | CC0 1.0 Universal — "public domain dedication, no attribution required" (model page) | 761,244 B (639,656 B as downloaded; see transcode note below) | 10,168 | 1024×1024 WEBP (×5) |

Pack page for the four 3DAssets models:
https://3dassets.dev/packs/bedroom-and-living-room-furniture
("Every pack on 3DAssets.dev is released under CC0 1.0 Universal";
"Yes to commercial use and no to credit.")

## Budget check (pipeline defaults: 50k tris / 1024px / 8 MB)

All five pass: largest file 640 KB, most triangles 10,168, largest texture
1024 px (exactly at the limit, not over). All are metre-scale, +Y up, feet
at y=0, front toward +Z (verified by parsing each GLB with the project's
own three.js loader before wiring in).

## Notes / trade-offs

- The 3DAssets pack is "realistic modern" in style; the models are flat
  low-poly colours (walnut / fabric grey / mustard / linen / fabric blue)
  that sit close to the game palette, but they are plainer than the
  procedural dressed versions in places: the CC0 bed is a plain
  upholstered double bed — it does NOT have the four-poster, red curtains
  or lantern garland the procedural bed has. See the screenshots before
  deciding whether to keep it.
- The CC0 bookcase is 0.92 m wide — half the width of the procedural shelf
  (1.8 m). It reads as a narrower bookcase against the north wall.
- The tape recorder is NOT a cassette recorder: no good CC0 portable
  cassette recorder was found (Poly Pizza's search returned nothing usable;
  Sketchfab CC0 boomboxes need an account to download). The Poly Haven
  Boombox is the closest CC0 alternative — a vintage 80s boombox with a
  cassette deck, tuner knobs and antenna. It is 0.72 m wide on the 1.6 m
  coffee table. This is a deliberate substitution, not a silent one.
- **Boombox transcode:** the downloaded VibeGamer GLB used
  `EXT_meshopt_compression`, which the game's GLTFLoader cannot load
  without a MeshoptDecoder — the first smoke run fell back to procedural
  with that exact warning. The file was decoded at build time with
  `tools/decode-meshopt.mjs` (uses the `meshoptimizer` package already in
  node_modules; geometry only, images/materials untouched) — 639,656 B →
  761,244 B, same 10,168 triangles. Two rounds were needed: the first
  decode left the geometry in a second virtual buffer (buffers[1],
  fallback:true) with no data in the file, which the loader rejected
  ("Invalid typed array length: 32488"); the fix merges everything into
  a single-buffer GLB (all views re-pointed to buffer 0, buffer 1 deleted,
  buffers[0].byteLength corrected). The original download is kept in
  `/tmp/cc0/boombox-polyhaven.glb` (ephemeral); re-run the script to
  reproduce the wired file.

## Verification (2026-12-04, `tools/smoke.mjs` — headless CDP)

- `npm run build` passes (704.87 kB / 182.36 kB gzip, same as the art pass).
- Smoke test: **PASS** — zero console errors, zero console warnings, zero
  failed requests. All 5 slots report `source: glb`, within budget:
  sofa 2,360 tris / 94 KB, shelf 4,760 / 201 KB, bed 1,944 / 80 KB,
  wardrobe 1,040 / 40 KB, tape-recorder 10,168 / 743 KB.
- Gameplay intact: menu → Begin → playing; Chapter 2 trigger fires on
  entering the Living Room; aiming at the recorder targets
  `tape-recorder`; E opens Puzzle 2; Escape returns to playing.
- Screenshots: `screenshots/ref-cc0-living.png`,
  `screenshots/ref-cc0-bedroom.png`, `screenshots/ref-cc0-boombox.png`,
  `screenshots/ref-cc0-bed.png`.
- Rejected, not used: Khronos glTF-Sample-Assets BoomBox (CC0) —
  10.6 MB file and 4× 2048 px textures, over both budgets. Vinish.dev
  1980s Boombox — CC BY 4.0, not CC0. Tripo/Krea free tiers — output is
  non-commercial, not usable for a competition entry.

## Honest visual judgement (from the ref-cc0 screenshots)

- **Sofa — good.** Proper cream two-seater with cushions; fits the palette
  and clearly beats the procedural box sofa.
- **Bookshelf — good, but narrow.** 0.92 m wide vs the procedural 1.8 m;
  reads as a small bookcase against the north wall. Books are colourful
  and visible. Acceptable.
- **Bed — the weak slot.** Clean cream upholstered bed, fits the room,
  but it LOSES the four-poster, red curtains and lantern garland the
  procedural bed had — the bedroom's signature look from reference 3.
  If the user wants that drama back, revert the bed slot to procedural
  (set `glb: null` on the `bed` slot in `src/world.ts`).
- **Wardrobe — good.** Clean cream two-door wardrobe, handles visible.
- **Boombox — good.** Real boombox silhouette: speakers, handle,
  telescoping antenna. Dark plastic reads a little murky in the dim
  room light, but the shape is unmistakable and it is a big step up from
  the procedural dark box. It is a boombox, not a cassette recorder —
  the game still calls it "Tape Recorder", which is correct for the
  story (it plays the two recordings). It is 0.47 m tall on the table
  vs the procedural 0.14 m — chunky but plausible for 1998.

(One harness artifact in the screenshots: the interact prompt can lag one
view behind a teleport at headless ~1 fps — e.g. the bed close-up shows
the M05 prompt. In real play the prompt updates every frame; the target
poll in the smoke test confirmed targeting is correct.)

- `tools/inspect-glb.mjs` — dependency-free GLB parser (triangles, bbox
  from accessor min/max, image dims for PNG).
- `tools/inspect-glb-three.mjs` — measures with the project's own three.js
  GLTFLoader (correct for KHR_mesh_quantization models; fails on textured
  GLBs under Node because the loader needs a browser Image — use the
  in-game asset report for those).

## Bed revert — 2026-12-04 ~15:49 WIB (user: "terserah kamu, atur saja")
- Bed slot reverted to procedural: `glb: null` on the `bed` slot in `src/world.ts`. The CC0 GLB bed (clean cream double bed) made the bedroom read like a modern hotel room; the procedural four-poster + red curtains + lantern garland is the room's signature gothic look (80.lv diorama reference). `public/assets/bed.glb` stays on disk, unreferenced, in case the decision flips back.
- `tools/smoke.mjs` updated to expect bed source `procedural` (4 GLB slots + bed procedural). Rebuilt + smoke test: PASS, zero console errors/warnings, zero failed requests. Bed report: procedural, 3,492 tris.

## Bedroom bookshelf — 2026-12-04 ~16:20 WIB (user: still empty area)
- Added slot `bedroom-bookshelf` (kind `shelf`, south wall at [8.5, 0, 4.65], rotationY PI, reuses CC0 `assets/bookshelf.glb`). Fills the bare south-wall stretch between the floor lamp and the nightstand. Smoke test updated (now checks it too): PASS, bedroom-bookshelf source=glb, 4,760 tris, 201 KB, within budget; 0 console errors.
