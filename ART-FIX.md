# ART-FIX — reference-driven art pass (2026-12-04)

Second art pass on top of the first lighting/materials/decoration pass.
Trigger: the user said the Week 1 rooms felt "asal asalan" next to the
approved design direction from the ChatGPT thread.

## References used (style + composition only)

The images from the ChatGPT thread are WEB REFERENCE ART (Superhive, The
Rookies, 80.lv, Godot Marketplace, Dribbble) — NOT ChatGPT generations.
All geometry in the game is original; nothing was copied from any source
image. The two downloaded references live in `reference/`:
- `06-m05-kimmys-room.jpg` — M05 child's desk (dusty-pink walls, salmon
  lamp, mint drawer boxes, crayon cup, pinned children's drawings).
- `07-m06-last-letter.jpg` — M06 last letter (parchment + cursive, black
  anglepoise lamp, envelope stack, pen).

Written descriptions for the five dead-URL references:
1. Entrance (Superhive "Horror Mansion"): plank walls, X-braced timber
   double door, staircase/banister, armchair, desk with warm lamp, crates,
   birdcage, paint cans.
2. Living Room (The Rookies): stone fireplace, five pictures above the
   mantel, tall bookshelf, striped armchair, floor lamp, coffee table with
   puzzle box.
3. Bedroom (80.lv "Stylized Solitude & Hope"): four-poster bed with red
   curtains, lantern garland + banner, rose window with cold moonlight,
   clawfoot bathtub, fallen door, wall lantern, red-orange floor glow.
4. Living Room clean target (Godot "Cozy Cartoon World") — PRIMARY STYLE
   ANCHOR: gallery walls, light wood floor, cream striped rug, orange-tan
   loveseat with cushions, sideboard with two striped-shade lamps,
   bookshelf with colourful books, terracotta plants, side table with
   mugs + teapot. Bright, even warm light, clean cartoon.
5. Haunted Room (Dribbble, Roman Klco): panelled walls, tall windows,
   round rug, carved armchair, candelabra, clock cabinet, fireplace,
   chandelier. Cool moonlight vs warm candle glow.

## What changed (all through the prop pipeline — Meshy swap-in intact)

### New textures (`src/textures.ts`)
- `stripeTexture()` — cream/tan vertical stripes (lampshades, throws).
- `drawingTexture(variant)` — ORIGINAL crayon doodles drawn procedurally
  (rainbow + sun; stick family + dog + house; star fairy + flowers).
- `letterTexture()` — aged parchment with abstract cursive-like scribble
  lines (no legible words) + wax seal.
- `roseWindowTexture()` — radial tracery in cool blue-white on deep blue.

### New prop kinds (`src/props.ts`)
- `crateCluster` — stacked crates + paint cans + golden birdcage (with a
  tiny bird on a perch).
- `teaTable` — round side table with teapot + two mugs.
- `bathtub` — cream clawfoot tub, slate water, brass faucet.
- `fallenDoor` — door panel leaning on the wall, X-braced, lean baked in.
- `roseWindow` — circular rose window, emissive cool blue.
- `drawing` — pinned child's crayon drawing (variant 0/1).

### Builder upgrades (existing kinds)
- `sofa` — two accent cushions (warm tan + slate-blue).
- `coffeeTable` — lace doily + open green puzzle box + 3 scattered pieces.
- `shelf` — two striped-shade mini lamps + blue pot on the top shelf.
- `bed` — four-poster: 4 posts + top frame + red curtains (tied back) +
  lantern garland (5 warm lights) + olive banner.
- `desk` — child's desk (ref 6): salmon-pink shaded lamp, mint-green
  drawer boxes, pencil cup with 4 crayons, 3 scattered crayons.
- `nightstand` — the last letter (ref 7): black anglepoise lamp (brass
  base, articulated arms), stack of 3 old envelopes, parchment letter.
- `consoleTable` — 2 bottles added (ref 1 desk dressing).

### World (`src/world.ts`)
- Doors: X-braced timber on BOTH doors (diagonal cross braces + mid rail
  on both faces) + the door knob moved to a proper handle height (it was
  floating at y=2.35 past the door edge — pre-existing bug, fixed here).
- New slots: Entrance armchair + crate cluster; 2 extra mantel pictures
  (5 above the fireplace now) + tea table in the Living Room; bathtub,
  rose window, fallen door, wall lantern, 2 pinned drawings in the
  Bedroom.
- Red-orange floor glow in the Bedroom centre (ref 3).
- `desk-vase` moved to (4.6, 0.8, 4.35) so it no longer collides with the
  desk's re-dressed top.

## Verification
- `npm run build` passes (704 kB / 182 kB gzip).
- Fresh screenshots: `screenshots/ref-entrance-a.png`,
  `ref-entrance-b.png`, `ref-living-a.png`, `ref-living-b.png`,
  `ref-bedroom-a.png`, `ref-bedroom-b.png` (2 angles per room).
- Close-ups: `screenshots/ref-bedroom-desk.png` (child's desk),
  `screenshots/ref-bedroom-nightstand.png` (anglepoise + letter).
- Full smoke test (`/tmp/tlm2/test.mjs`, unit + Run A + Run B + Run C):
  **61 passed, 0 failed** (re-run after the reference changes, 2026-12-04).
  Gameplay intact: Puzzle 1, Puzzle 2, trust decision, fragments, doors,
  flags, journal all verified.

## Notes / residual
- The night atmosphere is kept (refs 1/2/3/5 are all moody); ref 4 is
  the clean-stylized SHAPE/density anchor, not a demand for daylight.
- The Entrance armchair reads pale/white from some angles (all-cream
  builder) — a tan throw would help if the user wants more contrast.
- Meshy is still not accessible from the VM; all props remain procedural
  through the same pipeline (one manifest line + GLB under `public/assets/`
  per slot).

## Bedroom density pass (2026-12-04, same file — third pass)

Trigger: user looked at the post-CC0 bedroom shot and said the room still
had too much empty space — furniture hugged the walls, the middle was bare
planks.

### New prop kinds (`src/props.ts`, all procedural, palette-matched)
- `vanity` — dressing table with standing mirror (mirrorTexture), perfume
  bottles, brush, lit candle, round stool.
- `chest` — wooden trunk, brass bands + clasps, folded blanket on the lid.
- `rockingChair` — seat + slatted back + armrests + curved rockers (flat
  centre + upturned tips), seat cushion, cream back cushion, blanket over
  one arm.
- `wallShelf` — board + standing books + 2 jars + a lying book stack.
- `sewingBasket` — woven basket + folded cloth + spool + yarn balls.
- `shoePair` — two worn shoes, slightly askew.

### New slots (`src/world.ts`, all glb: null)
- Floor: chest at the foot of the bed (8.2, -0.95), rocking chair (5.8,
  1.2) + sewing basket (6.6, 1.9) on a second slate rug (6.0, 1.2),
  floor lamp (7.0, 4.35), shoes by the door (4.75, 1.35), 2 floor book
  stacks (9.8, 2.4) and (10.9, -1.9).
- Walls: vanity on the west wall north of the door (4.5, -2.8), coat
  stand by the door (4.6, -1.5), wall shelf on the north wall (5.0, 1.7),
  curtains framing the rose window (11.9, 0.5, rotY -PI/2), 3 more
  pictures (north 9.9, west 4.15/-3.9, east 11.94/3.6), a third drawing
  (variant 2, star fairy) above the desk.
- Untouched: four-poster bed, wardrobe GLB, bathtub, rose window, M05/M06
  corners, north window + its curtains (P3). Walk paths to the desk,
  nightstand, bed and door stay clear (player radius 0.35 — all gaps
  >= 0.7 m except the dead-end pocket between chest and bed, which
  nobody needs to walk through).

### Verification
- `npm run build` passes. Smoke test (`tools/smoke.mjs`): **PASS** — zero
  console errors/warnings, zero failed requests; bed still reports
  source=procedural (3,492 tris); Chapter 2 trigger + Puzzle 2 E-press
  still work. Screenshots: `ref-cc0-bedroom.png` (overwritten) +
  `ref-cc0-bedroom-c.png` (new NE-corner angle, added as a 5th view in
  the smoke test).
- Visual check (both angles, by the builder): the middle is no longer
  bare — chest + chair + two rugs + basket break it up; the room reads
  lived-in from the NE angle. Residuals: the vanity mirror reads as a
  flat grey panel from the steep SW angle (reads as a proper mirror from
  the NE angle); a small bare stretch remains east of the chest toward
  the bathtub, but it reads as a walkway, not emptiness.
