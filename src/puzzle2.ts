// Puzzle 2 — Audio Investigation (Chapter 2).
// Two recordings, two versions of the same night. The player may listen to
// both freely; choosing one is FINAL and sets ONLY discoveredTruth
// (via EndingState.chooseRecording). Choosing NEVER touches trustedTheVoice.

import { RECORDINGS, type RecordingId } from './ending';

export class Puzzle2 {
  private heard = new Set<RecordingId>();
  private chosen: RecordingId | null = null;

  constructor(
    private rootEl: HTMLElement,
    private statusEl: HTMLElement,
    private onHeard: (id: RecordingId) => void,
    private onChosen: (id: RecordingId) => void,
    private onPlaySound: (id: RecordingId) => void,
  ) {
    for (const id of ['A', 'B'] as RecordingId[]) {
      const playBtn = this.rootEl.querySelector<HTMLButtonElement>(`[data-play="${id}"]`);
      const chooseBtn = this.rootEl.querySelector<HTMLButtonElement>(`[data-choose="${id}"]`);
      playBtn?.addEventListener('click', () => this.play(id));
      chooseBtn?.addEventListener('click', () => this.choose(id));
    }
  }

  open(): void {
    this.render();
  }

  get isChosen(): boolean {
    return this.chosen !== null;
  }

  get choice(): RecordingId | null {
    return this.chosen;
  }

  get heardIds(): RecordingId[] {
    return [...this.heard];
  }

  private play(id: RecordingId): void {
    const def = RECORDINGS[id];
    const card = this.rootEl.querySelector<HTMLElement>(`[data-rec="${id}"]`);
    const transcript = card?.querySelector<HTMLElement>('.rec-transcript');
    if (transcript) {
      transcript.innerHTML = def.transcript
        .map((l) => `<p><b>${l.speaker}:</b> ${l.text}</p>`)
        .join('');
      transcript.classList.remove('hidden');
    }
    const status = card?.querySelector<HTMLElement>('.rec-status');
    if (status) status.textContent = 'Heard.';
    if (!this.heard.has(id)) {
      this.heard.add(id);
      this.onHeard(id);
    }
    this.onPlaySound(id);
  }

  private choose(id: RecordingId): void {
    if (this.chosen !== null) return; // choice is final
    this.chosen = id;
    this.onChosen(id);
    this.render();
  }

  private render(): void {
    for (const id of ['A', 'B'] as RecordingId[]) {
      const card = this.rootEl.querySelector<HTMLElement>(`[data-rec="${id}"]`);
      const chooseBtn = card?.querySelector<HTMLButtonElement>(`[data-choose="${id}"]`);
      const status = card?.querySelector<HTMLElement>('.rec-status');
      if (!card || !chooseBtn || !status) continue;
      if (this.chosen === id) {
        chooseBtn.disabled = true;
        chooseBtn.textContent = '✓ You believe this version';
        card.classList.add('chosen');
        status.textContent = 'Chosen — this is the version you believe.';
      } else if (this.chosen !== null) {
        chooseBtn.disabled = true;
        chooseBtn.textContent = 'Not chosen';
        card.classList.add('rejected');
      } else {
        chooseBtn.disabled = false;
        chooseBtn.textContent = 'This is what happened';
      }
    }
    this.statusEl.textContent = this.chosen
      ? `You believe Recording ${this.chosen} — "${RECORDINGS[this.chosen].short}".`
      : 'No recording chosen yet. Listen to both, then decide.';
  }
}
