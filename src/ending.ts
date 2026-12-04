// Ending-state logic — pure, no DOM, no Three.js. The ONE rule from the
// approved plan (PLAN.md):
//
//   Acceptance needs trustedTheVoice.
//   Truth needs discoveredTruth.
//   Both true  -> the player freely chooses at the end of Chapter 3.
//   Both false -> guard only (no ending unlocked; defensive state, never a
//                 designed branch — the game must handle it without
//                 soft-locking, and Week 3's ending gate consumes
//                 availableEndings()).
//
// Flag ownership (enforced here, not by convention):
//   trustedTheVoice is set ONLY by decideTrust() — the explicit Chapter 2
//   step 5 decision ("Memutuskan apakah akan mempercayai The Voice").
//   discoveredTruth is set ONLY by chooseRecording() — Puzzle 2.
//   chooseRecording() NEVER touches trustedTheVoice.

export type RecordingId = 'A' | 'B';
export type EndingId = 'acceptance' | 'truth';

export interface RecordingDef {
  id: RecordingId;
  title: string;
  /** Short label shown in the journal. */
  short: string;
  /** Transcript lines (placeholder VO in Week 2; ElevenLabs in Week 3). */
  transcript: { speaker: 'ELEANOR' | 'THE VOICE'; text: string }[];
}

export const RECORDINGS: Record<RecordingId, RecordingDef> = {
  A: {
    id: 'A',
    title: 'Recording A — "She wanted to stay"',
    short: 'She wanted to stay',
    transcript: [
      { speaker: 'ELEANOR', text: 'If anyone finds this — I did not leave. I wanted to stay. This house was my home.' },
      { speaker: 'ELEANOR', text: 'Something in these walls kept me here. I was happy, once. Remember that.' },
    ],
  },
  B: {
    id: 'B',
    title: 'Recording B — "She chose to leave"',
    short: 'She chose to leave',
    transcript: [
      { speaker: 'THE VOICE', text: 'She chose to leave. The door was open and she walked through it. That is the whole story.' },
      { speaker: 'THE VOICE', text: 'Do not look for a villain. Some people simply go, and the house keeps their echo.' },
    ],
  },
};

export class EndingState {
  /** null = the player has not made the trust decision yet. */
  trustedTheVoice: boolean | null = null;
  /** null = no recording chosen yet. */
  discoveredTruth: boolean | null = null;
  recordingChoice: RecordingId | null = null;
  heard = new Set<RecordingId>();

  get trustDecided(): boolean {
    return this.trustedTheVoice !== null;
  }

  get recordingChosen(): boolean {
    return this.recordingChoice !== null;
  }

  /**
   * THE SOLE setter of trustedTheVoice. Chapter 2 step 5 only.
   * Returns false (and changes nothing) if the decision was already made.
   */
  decideTrust(trust: boolean): boolean {
    if (this.trustedTheVoice !== null) return false;
    this.trustedTheVoice = trust;
    return true;
  }

  markHeard(id: RecordingId): void {
    this.heard.add(id);
  }

  /**
   * Puzzle 2 choice. Sets ONLY discoveredTruth:
   *   A ("She wanted to stay")  -> discoveredTruth = true
   *   B ("She chose to leave")  -> discoveredTruth = false
   * NEVER touches trustedTheVoice. Returns false if already chosen.
   */
  chooseRecording(id: RecordingId): boolean {
    if (this.recordingChoice !== null) return false;
    this.recordingChoice = id;
    this.discoveredTruth = id === 'A';
    return true;
  }

  /** Endings unlocked by the current flags. Pure table. */
  availableEndings(): EndingId[] {
    const t = this.trustedTheVoice;
    const d = this.discoveredTruth;
    if (t === true && d === true) return ['acceptance', 'truth'];
    if (t === true) return ['acceptance'];
    if (d === true) return ['truth'];
    return [];
  }

  /**
   * Guard state: both decisions made, both flags false, no ending unlocked.
   * Defensive only — the game must show the guard message and stay playable.
   */
  get isGuardState(): boolean {
    return this.trustedTheVoice === false && this.discoveredTruth === false;
  }

  /** Plain snapshot for the journal / debug hooks / tests. */
  snapshot(): {
    trustedTheVoice: boolean | null;
    discoveredTruth: boolean | null;
    recordingChoice: RecordingId | null;
    heard: RecordingId[];
    endings: EndingId[];
    guard: boolean;
  } {
    return {
      trustedTheVoice: this.trustedTheVoice,
      discoveredTruth: this.discoveredTruth,
      recordingChoice: this.recordingChoice,
      heard: [...this.heard],
      endings: this.availableEndings(),
      guard: this.isGuardState,
    };
  }
}
