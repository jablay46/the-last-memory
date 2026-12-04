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
    { id: 'lr-2', speaker: 'THE VOICE', text: 'Her family lived here. The tape recorder on the coffee table still works. Listen to both versions — then tell me which one you believe.' },
    { id: 'lr-3', speaker: 'NARRATION', text: 'A family photograph on the shelf. A cassette tape on the table. The room is waiting for you to look.' },
  ],
  bedroomLocked: [
    { id: 'br-1', speaker: 'THE VOICE', text: 'Not yet. The bedroom keeps the last memory — and it is not ready for you.' },
  ],
  puzzle2Intro: [
    { id: 'p2-0', speaker: 'THE VOICE', text: 'Two recordings. One tape, two voices, two different truths. Play them both. There is no wrong answer — only the one you choose to believe.' },
  ],
  recordingHeardA: [
    { id: 'p2-a', speaker: 'ELEANOR', text: '"I did not leave. I wanted to stay. This house was my home."' },
  ],
  recordingHeardB: [
    { id: 'p2-b', speaker: 'THE VOICE', text: '"She chose to leave. The door was open and she walked through it. That is the whole story."' },
  ],
  recordingChosenA: [
    { id: 'p2-ca', speaker: 'NARRATION', text: 'You believe her. She wanted to stay — so something kept her here. The truth is in this house.' },
    { id: 'p2-ca2', speaker: 'THE VOICE', text: 'So you believe her version. Interesting. Keep it close — you will need it.' },
  ],
  recordingChosenB: [
    { id: 'p2-cb', speaker: 'NARRATION', text: 'You believe The Voice. She chose to leave — the door was open, and she walked out.' },
    { id: 'p2-cb2', speaker: 'THE VOICE', text: 'A clean story. No villain, no mystery. Just a woman who went away. Hold on to that.' },
  ],
  trustAsk: [
    { id: 'tr-0', speaker: 'THE VOICE', text: 'You have heard both versions now. Before we go further, answer me honestly — do you trust me?' },
    { id: 'tr-1', speaker: 'NARRATION', text: 'The house is quiet. The question hangs in the air, and there is no way around it.' },
  ],
  trustYes: [
    { id: 'tr-y1', speaker: 'THE VOICE', text: 'Then I will not lie to you again. Whatever waits in the bedroom — we face it together.' },
    { id: 'tr-y2', speaker: 'NARRATION', text: 'Something in the house exhales, like a held breath finally released.' },
  ],
  trustNo: [
    { id: 'tr-n1', speaker: 'THE VOICE', text: 'Wise. Or afraid. Either way — I will not stop you. The house keeps its own counsel.' },
    { id: 'tr-n2', speaker: 'NARRATION', text: 'The silence that follows is heavier than before. You are on your own now.' },
  ],
  guardState: [
    { id: 'gd-1', speaker: 'THE VOICE', text: 'You trust no one, and you believe nothing she said. Then there is no ending I can offer you — only the house, waiting.' },
    { id: 'gd-2', speaker: 'NARRATION', text: 'No ending is unlocked. The truth you carry agrees with no one — not even yourself.' },
  ],
  chapter2Complete: [
    { id: 'c2-1', speaker: 'NARRATION', text: 'Chapter 2 is done. The Living Room has told you everything it can. The Bedroom door waits — and whatever is behind it, you have already chosen what to believe.' },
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
