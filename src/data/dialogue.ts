// Placeholder dialogue for Week 1. Week 3 replaces every line with finalized
// script + ElevenLabs voice-over. Format matches the plan: DialogueEntry with
// default / truthVariant, fully deterministic, no runtime AI.
export interface DialogueEntry {
  id: string;
  speaker: 'NARRATION' | 'THE VOICE' | 'ELEANOR';
  text: string;
  truthVariant?: string;
}

export const PLACEHOLDER_DIALOGUE: Record<string, DialogueEntry[]> = {
  intro: [
    { id: 'intro-1', speaker: 'NARRATION', text: '1998. The cassette said: "If you still remember me, come home."' },
    { id: 'intro-2', speaker: 'NARRATION', text: 'The house has been empty for years. The door is open. It was waiting.' },
    { id: 'intro-3', speaker: 'THE VOICE', text: 'You came. I was not sure you would remember the way.' },
  ],
  archiveIntro: [
    { id: 'arch-1', speaker: 'THE VOICE', text: 'The Memory Archive. Place what you find inside it, and it will show you what was.' },
    { id: 'arch-2', speaker: 'THE VOICE', text: 'But remember — a memory is not the truth. It is only what someone chose to keep.' },
  ],
  puzzleSolved: [
    { id: 'p1-1', speaker: 'NARRATION', text: 'The photograph is whole again. A family, smiling. Someone has torn the edges.' },
    { id: 'p1-2', speaker: 'THE VOICE', text: 'See? It was never lost. Only waiting for someone willing to look.' },
    { id: 'p1-3', speaker: 'NARRATION', text: 'Somewhere down the hall, a door unlocks itself.' },
  ],
  livingRoomEnter: [
    { id: 'lr-1', speaker: 'NARRATION', text: 'The Living Room. Dust on every surface — except the photographs. Someone kept those clean.' },
    { id: 'lr-2', speaker: 'THE VOICE', text: 'Her family lived here. Ask the photographs what they remember. (Chapter 2 arrives in Week 2.)' },
  ],
  bedroomLocked: [
    { id: 'br-1', speaker: 'THE VOICE', text: 'Not yet. The bedroom keeps the last memory — and it is not ready for you. (Chapter 3 arrives in Week 3.)' },
  ],
  fragmentM01: [
    { id: 'm01', speaker: 'NARRATION', text: 'An old photograph. A woman on the porch, laughing. On the back, in faded ink: "Eleanor, summer 1989."' },
  ],
  fragmentM02: [
    { id: 'm02', speaker: 'NARRATION', text: 'A torn letter. Only one line survives: "…do not believe everything she tells you…"' },
  ],
  fragmentM03: [
    { id: 'm03', speaker: 'NARRATION', text: 'A family photograph. Four faces, one of them scratched out with a thumbnail.' },
  ],
  fragmentM04: [
    { id: 'm04', speaker: 'NARRATION', text: 'A cassette tape, unlabeled. The ribbon inside is wound tight, as if it was played a hundred times.' },
  ],
  fragmentM05: [
    { id: 'm05', speaker: 'NARRATION', text: "A child's drawing: a house, a woman, a small figure holding her hand. The crayon is pressed so hard it tore the paper." },
  ],
  fragmentM06: [
    { id: 'm06', speaker: 'NARRATION', text: 'A final letter, never sent. "If you are reading this, then I have already forgotten you. Forgive me."' },
  ],
};
