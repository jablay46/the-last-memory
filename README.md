# THE LAST MEMORY — Week 2 Build (v0.2.0)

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

## Week 2 milestone — what works (new in v0.2.0)

- **Chapter 2 playable end-to-end**: Living Room → fragments M03/M04 →
  tape recorder → Puzzle 2 → trust decision → Chapter 2 complete.
  Bedroom door stays locked (Chapter 3 = Week 3).
- **Trust decision (Chapter 2 step 5)** — the SOLE setter of
  trustedTheVoice, mandatory (no dismiss, Esc does nothing), fires once
  P2 is solved AND M03+M04 are found.
- **Puzzle 2 — Audio Investigation**: two recordings, A "She wanted to
  stay" → discoveredTruth = true, B "She chose to leave" →
  discoveredTruth = false. Listening changes no flags; choosing is final
  and NEVER touches trustedTheVoice.
- **Ending logic** (`src/ending.ts`, pure + unit-tested): Acceptance needs
  trustedTheVoice, Truth needs discoveredTruth, both true → both unlocked,
  both false → guard state (no ending, game stays playable).
- **Evidence journal expanded**: fragments + recordings (heard/chosen) +
  trust state + unlocked endings / guard note.
- **Asset pipeline** (`src/assets.ts`): every prop is a slot; Meshy GLBs
  load with triangle/texture/file-size budget checks and fall back to
  procedural models on any failure. **Meshy itself is NOT accessible from
  this VM (no account/key on file) — all slots are procedural for now;**
  swapping in a real GLB is one manifest line, no code change.
- **Procedural props upgraded**: sofa with cushions, shelf with books,
  armchair, bed with blanket, wardrobe, nightstand, desk, floor lamp,
  fireplace with ember glow, tape recorder with spinning reels, picture
  frames with painted canvases, hanging lamp.
- **Polish**: baseboards, door-frame trim, moonlight shafts, rug borders,
  dust 220 → 300.

## Verified (headless Chromium, SwiftShader)

- `npm run build` passes (tsc + vite, 679 kB JS bundle, gzip 175 kB).
- Headless end-to-end test (`/tmp/tlm2/test.mjs`): Run A (distrust + B →
  guard) **26/26 passed**, Run B (trust + A → both endings) **26/26
  passed**, Run C (asset pipeline) **8/8 passed** — zero console/page
  errors in all runs. Unit tests for the ending logic
  (`/tmp/tlm2/unit/test-ending.mjs`): **24/24 assertions passed**.
- Screenshots: `screenshots/week2-livingroom.png`,
  `screenshots/week2-puzzle2.png`, `screenshots/week2-trust.png`,
  `screenshots/week2-journal.png`.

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

## What is placeholder (Week 3+ replaces it)

- All 3D art is procedural stylized (Meshy GLBs: pending account/access —
  see WEEK2.md for the swap-in procedure).
- All dialogue is temporary placeholder text; no voice-over yet (ElevenLabs
  VO lands in Week 3, dialogue finalized then).
- No music, only a placeholder drone + beeps + recording tone patterns.
- Fragment visuals are glowing boxes/cylinders, not photo/letter/cassette
  models.
- Endings are wired (flags + journal) but not presented — the ending-choice
  UI is Week 3.
- No rain, no baked lighting, no post-processing yet.

## What remains for Week 3 (18–24 Dec, per PLAN.md)

- Chapter 3 playable: Puzzle 3 (clock 21:15, lamp OFF, curtain OPEN),
  both endings presented (ending-choice UI from
  `EndingState.availableEndings()`), guard-state handling at the gate.
- ALL dialogue finalized + ALL ElevenLabs VO generated + English subtitles.
- Fragment visuals replaced; Meshy GLB swap-in if access exists.
- Story + VO locked after 24 Dec.

## Project layout

```
PLAN.md                  approved production plan (source of truth)
WEEK1.md / WEEK2.md      milestone status notes
index.html               HTML shell + all UI overlays
src/
  main.ts                entry (exposes window.__game for debugging)
  game.ts                state machine, raycast interaction, doors, chapters,
                         Puzzle 2 + trust decision + ending wiring
  ending.ts              ending-state logic (pure, unit-tested): flags,
                         availableEndings(), guard state
  player.ts              FPS controller + flashlight + collision
  world.ts               house, doors, fragments, tape recorder, furniture
                         slots (FURNITURE_SLOTS), lights, dust
  assets.ts              asset pipeline: GLB load + budget validation +
                         procedural fallback (AssetManager)
  props.ts               procedural stylized furniture (PropKind builders)
  palette.ts             plan palette (#C89B65 / #647C8E / #51483E / #DDD5C5)
  fragments.ts           fragment definitions + foundM01–foundM06 tracking
  puzzle1.ts             Memory Reconstruction drag-and-drop puzzle
  puzzle2.ts             Audio Investigation (two recordings, one choice)
  dialogue.ts            (in src/data/) placeholder dialogue entries
  audio.ts               Web Audio ambience + SFX + recording tones
  ui.ts                  menu / HUD / pause / journal / subtitles / toasts
  style.css              all UI styling (plan palette)
tests/
  fixtures/test-box.glb  generated 1-triangle GLB (pipeline test fixture)
```

## Notes

- The Bedroom door is intentionally locked in this build (Chapter 3 content
  arrives in Week 3); the Living Room opens only after Puzzle 1.
- No secrets, keys, or credentials anywhere in this project.
- The headless smoke test needs `--disable-background-timer-throttling`
  (headless Chrome throttles setTimeout in background tabs, which delays
  the loading screen — a test artifact, not a game bug).
