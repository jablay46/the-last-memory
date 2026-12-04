# THE LAST MEMORY — Production Plan (APPROVED, ready to build)

Chroma Awards Season 2 — Games division, **Interactive Narrative (presented by Pickford)**.
Prize: $3,500 per category (1st $2,000 / 2nd $1,000 / 3rd $500). Deadline: **7 Jan 2027, 23:45 PT = 8 Jan 2027, 14:45 WIB**. Internal submission target: **5 Jan 2027** (2-day buffer). Feature freeze: **31 Dec 2026**.

## Concept
3D first-person psychological mystery. Tagline: "Some memories are not meant to be remembered. Others are not meant to be forgotten."
Year 1998. The player receives an unnamed cassette: "If you still remember me, come home." They arrive at the old abandoned house of Eleanor, a woman who disappeared years earlier. Inside is the Memory Archive, a device that restores memories stored in objects. As memories return, contradictions appear and the house becomes illogical. Three interpretations: tragedy / deliberate erasure / the player has a forgotten connection. The player decides which version of the truth survives.

Characters: The Player (identity hidden), Eleanor (centre of the mystery), The Voice (most important — never clear if helping or manipulating), The Child (NOT an active character — present only via fragment M05).

## Structure — 3 chapters, 3 rooms, 10–12 min total
- **Ch. 1 The Arrival — Entrance (2–3 min):** movement, interaction, flashlight, Memory Archive intro, first cassette.
- **Ch. 2 The Forgotten — Living Room (4 min):** Eleanor's family via photos, letters, objects. Includes the explicit trust decision (Ch. 2 step 5).
- **Ch. 3 The Truth — Bedroom (4–5 min):** assemble clues, final interpretation, consequences.

## Memory fragments (6, 2 per room) — tracked as foundM01–foundM06
- M01 Old Photograph, M02 Torn Letter (Entrance)
- M03 Family Photograph, M04 Cassette Tape (Living Room)
- M05 Child's Drawing, M06 Final Letter (Bedroom)

## Puzzles (3, 1 per chapter)
- **P1 Memory Reconstruction (Ch. 1 gate — opens the Living Room):** 3 photo pieces, drag-and-drop, 90° rotation, snap points, 45–60 sec.
- **P2 Audio Investigation (Ch. 2):** two recordings — A "She wanted to stay" → discoveredTruth = true; B "She chose to leave" → discoveredTruth = false. NO right or wrong answer; the choice sets the flag. P2 NEVER changes trustedTheVoice.
- **P3 The Final Memory (Ch. 3, environmental):** clock to 21:15, lamp OFF, curtain OPEN, 60–90 sec.

## Endings (2) — flag logic (ONE rule)
- **Acceptance** needs trustedTheVoice. **Truth** needs discoveredTruth. Both true → player freely chooses at the end of Chapter 3. Both false → guard only (cannot happen in normal play).
- **trustedTheVoice is set ONLY by the explicit Chapter 2 step 5 decision** (mandatory for all players): trust → true, distrust → false. No other moment changes it.
- QA must test all reachable combinations via gameplay (trust+A, trust+B, distrust+A); guard state via unit test.

## Tech
- Engine: **Three.js + TypeScript**, build **Vite**. UI: HTML/CSS (+React optional, plain Three.js preferred over React Three Fiber). Physics: Rapier3D if needed. Format: GLB/GLTF. Audio: Web Audio API. State: Zustand. Validation: Zod.
- **AI tools (production only — runtime stays AI-free):** ElevenLabs for ALL voice (The Voice dialogue, chapter narration, fragment VO, recording voices) — dialogue written and finalized first, audio exported locally, no ElevenLabs API at runtime. Meshy for 3D assets (furniture/decor/props across ALL three rooms — several main assets, not one demo object), exported + optimized with polygon/texture/file-size checks.
- **AI evidence for judges (7 items):** Meshy generation screenshots, furniture/prop results, ElevenLabs generation recording, sample audio files, deterministic-dialogue diagram, short behind-the-scenes video, dedicated evidence folder.
- Dialogue: pre-written JSON (DialogueEntry with default/truthVariant), fully deterministic. No API call, no inference cost, no latency at runtime.
- Visuals: **Clean Stylized** (NOT photorealism) — stylized clean shapes, hand-painted/subtle PBR, baked + a few dynamic lights, soft shadows. Palette: #C89B65 / #647C8E / #51483E / #DDD5C5. Volumetric-feel lighting, fog, dust, rain.
- Controls: WASD move, mouse look, E interact, Shift sprint, F flashlight, Tab Evidence journal, Q Memory Archive, Esc pause. Settings: mouse sensitivity, audio volume, graphics quality.
- Performance: 60 FPS desktop target, 30 FPS minimum on lower configs. Initial download target ~25–40 MB.
- Hosting: Cloudflare Pages (primary), Vercel (alternative). Language: English (dialogue + subtitles).

## Roadmap
- **Week 1 (4–10 Dec) — Foundation + Entrance:** Vite + Three.js + TS setup, menu + loading, first-person controller, raycast interaction, blockout of ALL THREE rooms, fragment system, **Puzzle 1 complete**, Chapter 1 playable end-to-end. Temporary dialogue OK.
- **Week 2 (11–17 Dec) — Living Room:** journal, Audio Puzzle (P2), Chapter 2 playable, Meshy production + integration, all-room polish.
- **Week 3 (18–24 Dec) — Bedroom + Narrative & AI:** Puzzle 3, both endings, ALL dialogue finalized, ALL ElevenLabs VO generated, English subtitles finalized + integrated. Story + VO locked after 24 Dec. No placeholder dialogue/audio left.
- **Week 4 (25–31 Dec) — Polish:** endings, cinematics, lighting/post, audio mixing, final UI, performance. Freeze 31 Dec. No new features after.
- **Week 5 (1–5 Jan) — Release:** 1 Jan full playthrough + bugfix; 2 Jan external playtesting (min. 2 independent testers); 3 Jan QA (both endings, subtitles, performance, browser compatibility — Chrome + Edge); 4 Jan final build + hosting + download verification + full gameplay recording + thumbnail creation; 5 Jan internal submission. 6–7 Jan buffer.

## Submission package
Playable public link (embeddable, not private/unlisted/passworded) + downloadable build + thumbnail + full gameplay video + AI behind-the-scenes video + Meshy screenshots + ElevenLabs recording + deterministic-dialogue diagram + AI-use description. Logline max 250 chars, description max 4,000 chars.

## Definition of Done (key items)
All dialogue pre-written; no API/AI runtime dependency; game hosted and publicly accessible; downloadable build verified; thumbnail made 4 Jan with gameplay recording; all submission materials ready before 5 Jan submission; both endings reachable via different choices; subtitles match dialogue; 60/30 FPS targets met.
