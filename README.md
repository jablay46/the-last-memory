# THE LAST MEMORY — Week 1 Foundation Build (v0.1.0)

Chroma Awards Season 2 — Games division, **Interactive Narrative (presented by Pickford)**.
Full approved spec: [PLAN.md](./PLAN.md). Internal submission target: **5 Jan 2027**.

## What this is

3D first-person psychological mystery. 1998. The player receives an unnamed
cassette — *"If you still remember me, come home"* — and enters Eleanor's
abandoned house. A device called the Memory Archive restores memories stored
in objects; as memories return, contradictions appear and the house becomes
illogical.

## Run it

```bash
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # tsc + vite build → dist/
npm run preview  # serve the production build
```

Stack: **Vite 6 + Three.js 0.187 + TypeScript 5.6**. No runtime AI, no API
calls, no network requests at runtime (all assets are local placeholders).

## Week 1 milestone — what works

- **Scaffold**: Vite + Three.js + TypeScript, `npm run build` passes.
- **First-person controller**: WASD move, mouse look (Pointer Lock), Shift
  sprint, F flashlight (spotlight), AABB wall/furniture collision.
- **Main menu + loading screen** (title, tagline, How to play, mouse
  sensitivity + volume settings), **pause menu** (Esc), **Evidence journal**
  (Tab — lists fragments found so far).
- **Blockout of ALL THREE rooms** (Entrance, Living Room, Bedroom) with
  clean-stylized placeholder materials in the plan palette
  (#C89B65 / #647C8E / #51483E / #DDD5C5): walls, floors, wainscot trim,
  windows, furniture blockout (sofa, tables, shelf, bed, wardrobe, desk,
  fireplace, lamps), Memory Archive pedestal, dust particles, fog, moonlight
  + warm lamps, soft shadows.
- **Fragment system** (foundM01–foundM06): 6 glowing placeholder fragments,
  2 per room; raycast interaction (E) collects them, counter in the HUD,
  journal updates, placeholder dialogue line per fragment.
- **Puzzle 1 — Memory Reconstruction** (Chapter 1 gate): 3 photo pieces,
  drag-and-drop into snap slots, click to rotate 90°, pieces only snap in
  their own slot at 0°. Solving it unlocks and opens the Living Room door.
- **Chapter 1 playable end-to-end**: menu → loading → spawn in Entrance →
  explore → find the Archive → solve Puzzle 1 → Living Room opens →
  Chapter 2 title card. Temporary placeholder dialogue throughout
  (`src/data/dialogue.ts`, marked PLACEHOLDER).
- **Audio**: Web Audio API placeholder ambience (low drone) + SFX
  (click / pickup / snap / solve chime / door / error), volume setting wired.

## Verified (headless Chromium, SwiftShader)

- `npm run build` passes (tsc + vite, 560 kB JS bundle, gzip 142 kB).
- Dev server serves the game (HTTP 200 for `/`, `main.ts`, `style.css`).
- Headless CDP end-to-end smoke test (`/tmp/tlm-test.mjs`, 22 checks):
  menu → Begin → HUD → raycast the Memory Archive → E opens Puzzle 1 →
  rotate + drag all 3 pieces → door opens → Chapter 2 triggers →
  collect M01 → bedroom door stays locked → flashlight + journal work →
  zero console errors. **22/22 passed.**

## What is placeholder (Week 2+ replaces it)

- All 3D art is box blockout with flat colors (Meshy production assets land
  in Week 2; GLB/GLTF integration).
- All dialogue is temporary placeholder text; no voice-over yet (ElevenLabs
  VO lands in Week 3, dialogue finalized then).
- No music, only a placeholder drone + beeps.
- Fragment visuals are glowing boxes/cylinders, not photo/letter/cassette
  models.
- No rain, no baked lighting, no post-processing yet.

## What remains for Week 2 (11–17 Dec, per PLAN.md)

- Chapter 2 playable: trust decision (Ch. 2 step 5 — the SOLE setter of
  trustedTheVoice), Audio Puzzle P2 (two recordings → discoveredTruth flag).
- Evidence journal expansion (recordings + trust state).
- Meshy production + integration (furniture/decor/props across all 3 rooms).
- All-room polish pass.

## Project layout

```
PLAN.md                  approved production plan (source of truth)
index.html               HTML shell + all UI overlays
src/
  main.ts                entry (exposes window.__game for debugging)
  game.ts                state machine, raycast interaction, doors, chapters
  player.ts              FPS controller + flashlight + collision
  world.ts               house blockout, doors, fragments, lights, dust
  fragments.ts           fragment definitions + foundM01–foundM06 tracking
  puzzle1.ts             Memory Reconstruction drag-and-drop puzzle
  dialogue.ts            (in src/data/) placeholder dialogue entries
  audio.ts               Web Audio ambience + SFX
  ui.ts                  menu / HUD / pause / journal / subtitles / toasts
  style.css              all UI styling (plan palette)
```

## Notes

- The Bedroom door is intentionally locked in this build (Chapter 3 content
  arrives in Week 3); the Living Room opens only after Puzzle 1.
- No secrets, keys, or credentials anywhere in this project.
- The headless smoke test needs `--disable-background-timer-throttling`
  (headless Chrome throttles setTimeout in background tabs, which delays
  the loading screen — a test artifact, not a game bug).
