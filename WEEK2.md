# Week 2 status — Living Room, Puzzle 2, trust decision, asset pipeline (2026-12-04)

**Result: Chapter 2 is playable end-to-end. Verified by a headless
end-to-end test: 26/26 checks in Run A (guard path) + 26/26 in Run B
(both-true path), 8/8 asset-pipeline checks in Run C, 24/24 unit
assertions for the ending logic — zero console/page errors in all runs.**

## Verified working

- **Chapter 2 playable end-to-end**: menu → Puzzle 1 → Living Room →
  fragments M03/M04 → tape recorder → Puzzle 2 → trust decision →
  Chapter 2 complete. Bedroom door stays locked (Chapter 3 = Week 3).
- **Trust decision (Chapter 2 step 5)** — the SOLE setter of
  trustedTheVoice (`EndingState.decideTrust()`; nothing else in the game
  calls it). Mandatory overlay: no close button, Esc does nothing, fires
  once P2 is solved AND M03+M04 are found.
- **Puzzle 2 — Audio Investigation**: tape recorder on the coffee table;
  two recordings (A "She wanted to stay" → discoveredTruth = true,
  B "She chose to leave" → discoveredTruth = false). Listening changes no
  flags; choosing is final and locks both buttons; choosing NEVER touches
  trustedTheVoice (asserted in unit + gameplay tests).
- **Ending logic** (`src/ending.ts`, pure + unit-tested, 24 assertions):
  Acceptance needs trustedTheVoice, Truth needs discoveredTruth, both
  true → both unlocked, both false → guard state (no ending, game stays
  playable, journal shows the guard note). All reachable combinations are
  reachable through gameplay: trust+A → both, trust+B → Acceptance,
  distrust+A → Truth, distrust+B → guard.
- **Evidence journal expanded**: Fragments + Recordings (heard / chosen) +
  The Voice (trust state) + Endings (unlocked list / guard note).
- **Asset pipeline** (`src/assets.ts` + `src/props.ts`): every prop is a
  slot in `FURNITURE_SLOTS`; GLB fetch → parse → triangle/texture/file-size
  budget check (50k tris / 1024px / 8 MB defaults) → accept or procedural
  fallback with a warning. Verified with a generated 1-triangle GLB
  fixture (`tests/fixtures/test-box.glb`): loads, counts 1 triangle,
  missing GLB and over-budget GLB both fall back correctly.
- **Procedural props upgraded** through the same pipeline (sofa with
  cushions, shelf with books, armchair, bed with blanket + pillow,
  wardrobe with doors, nightstand, desk with papers, floor lamp, fireplace
  with ember glow, tape recorder with spinning reels, picture frames with
  painted canvases, hanging lamp, coat rack, console table).
- **Polish pass**: baseboards, door-frame trim, picture frames, moonlight
  shafts from the windows, rug borders, dust 220 → 300, favicon 404 fixed
  (data-URI icon).
- Placeholder recording audio: distinct tone patterns per recording
  (A warm/rising, B cold/falling). ElevenLabs VO lands in Week 3.

## Meshy status — NOT accessible from this VM

No Meshy account or API key is on file, and this task forbids creating
accounts or spending money — so **no Meshy asset was generated**. All 13
manifest slots are procedural (`glb: null`). To swap in a real Meshy GLB:
set `glb: 'assets/<name>.glb'` on the slot in `src/world.ts`
(`FURNITURE_SLOTS`) and drop the file under `public/assets/` — no code
change needed; the pipeline validates it on load and falls back if it is
over budget or fails to parse.

## Bugs found and fixed during verification

1. **Tape recorder hitbox swallowed fragment M04** — first placed at
   M04's exact spot with a 1.2 m hitbox. Moved to (2.3, 0.8, -1.5) and
   shrank the hitbox to 0.7 m; aiming at each object's centre now hits
   the right one.
2. **Trust overlay stacked on the Puzzle 2 overlay** — the decision fired
   the moment P2 was chosen, while P2 was still open. It now fires when
   the P2 overlay closes (see `closePuzzle2`).
3. **Puzzle 1 drag flaked under SwiftShader** (Run B, first attempt) —
   a missed drag ended the 3-attempt solver with the puzzle unsolved.
   The harness now retries until all 3 pieces are placed (12 attempts,
   12 drag steps); the game code was not at fault.
4. **Favicon 404** — no icon link; added a data-URI icon. The harness now
   also reports the URL of any failed request instead of a bare 404.

## What is placeholder

- All 3D art is procedural stylized (Meshy GLBs: pending account/access).
- All dialogue is temporary placeholder text; no voice-over yet
  (ElevenLabs VO: Week 3).
- No music — placeholder drone + beeps + recording tone patterns only.
- Fragment visuals are still glowing boxes/cylinders (Week 3 replaces
  with photo/letter/cassette models or Meshy props).
- No rain, no baked lighting, no post-processing yet.
- Endings are wired (flags + journal) but not presented — the ending-choice
  UI is Week 3, consuming `EndingState.availableEndings()`.

## Screenshots

- `screenshots/week2-livingroom.png` — Living Room with upgraded props
- `screenshots/week2-puzzle2.png` — Audio Investigation overlay
- `screenshots/week2-trust.png` — trust decision overlay
- `screenshots/week2-journal.png` — expanded journal (guard path)

## Test harness

`/tmp/tlm2/test.mjs` (Playwright-core + cached Chromium, SwiftShader) +
`/tmp/tlm2/unit/test-ending.mjs` (24 assertions, run with node after
`tsc` compiling `src/ending.ts`). Full run ≈ 5 min: Run A (distrust+B),
Run B (trust+A), Run C (asset pipeline). Re-run: `cd /tmp/tlm2 &&
node test.mjs`. Note: /tmp is wiped on VM restarts — the harness lives
there, the game + fixtures live in the project.

## Remains for Week 3 (18–24 Dec, per PLAN.md)

- Chapter 3 playable: Puzzle 3 (clock 21:15, lamp OFF, curtain OPEN),
  both endings presented (ending-choice UI from `availableEndings()`),
  guard-state handling at the gate.
- ALL dialogue finalized + ALL ElevenLabs VO generated + subtitles.
- Fragment visuals replaced; Meshy GLB swap-in if access exists.
- Story + VO locked after 24 Dec.
