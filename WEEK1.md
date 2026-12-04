# Week 1 status — foundation + Entrance, Puzzle 1 complete (2026-12-04)

**Result: Chapter 1 is playable end-to-end. Verified by a headless
end-to-end test: 22/22 checks passed, zero console errors.**

## Verified working

- `npm run build` passes (tsc + vite; JS bundle 559 kB, gzip 141 kB).
- Dev server serves the game; menu renders (screenshot `screenshots/week1-menu.png`).
- First-person controller: WASD, mouse look (Pointer Lock), Shift sprint,
  F flashlight, AABB collision.
- Menu + loading screen + pause (Esc) + Evidence journal (Tab).
- Blockout of all three rooms (Entrance, Living Room, Bedroom) in the plan
  palette, with furniture blockout, Memory Archive pedestal, dust, fog,
  moonlight + lamps, soft shadows.
- Fragment system (foundM01–foundM06): 6 glowing placeholders, 2 per room;
  E collects, HUD counter + journal update.
- Puzzle 1 (Memory Reconstruction): 3 photo pieces, drag-and-drop,
  click-to-rotate 90°, snap only in the correct slot at 0°. Solving it
  unlocks and swings open the Living Room door; crossing the doorway
  triggers the Chapter 2 title card.
- Placeholder dialogue (Narration / The Voice) with subtitles; Web Audio
  placeholder ambience + SFX; volume + sensitivity settings wired.

## Bugs found and fixed during verification

1. **Puzzle click-to-rotate silently failed** — the click detector required
   press→release within 350 ms. On a slow frame (or slow device) the
   dispatch took longer, so clicks were treated as drags and pieces never
   rotated. Fixed: a click is now decided by movement alone (no time
   limit) — `src/puzzle1.ts`.
2. **E-press / raycast looked flaky across runs** — headless Chrome throttles
   `setTimeout` in background tabs, delaying the loading screen by seconds.
   Test artifact, not a game bug. The test now launches Chrome with
   `--disable-background-timer-throttling` and polls for the interact label
   instead of assuming a fixed delay.
3. **Door `open` flag is only set when the swing animation finishes**
   (~0.77 s of game time; frame delta is clamped to 0.05 s, so under
   SwiftShader the swing takes many wall-seconds). Test now polls for it.
4. Added `Player.teleport(x, z, yaw)` (`src/player.ts`) — used by the test
   harness and handy for debugging; no gameplay effect.

## What is placeholder

- All 3D art is box blockout with flat colors (Meshy production assets:
  Week 2).
- All dialogue is temporary placeholder text; no voice-over yet (ElevenLabs
  VO: Week 3).
- No music — placeholder drone + beeps only.
- Fragment visuals are glowing boxes, not photo/letter/cassette models.
- No rain, no baked lighting, no post-processing.

## Screenshots

- `screenshots/week1-menu.png` — main menu
- `screenshots/week1-entrance.png` — in-game, Entrance (HUD + narration)
- `screenshots/week1-puzzle1.png` — Puzzle 1 overlay
- `screenshots/week1-livingroom.png` — Living Room interior

## Test harness

`/tmp/tlm-test.mjs` — headless Chromium (Playwright build) via CDP,
`--disable-background-timer-throttling`. 22 checks, ~3 min under
SwiftShader. `/tmp/tlm-shots.mjs` captures the screenshots.

## Remains for Week 2 (11–17 Dec, per PLAN.md)

- Chapter 2 playable: trust decision (Ch. 2 step 5 — sole setter of
  trustedTheVoice), Audio Puzzle P2 (two recordings → discoveredTruth).
- Evidence journal expansion (recordings + trust state).
- Meshy production + integration (furniture/decor/props, all 3 rooms).
- All-room polish pass.
