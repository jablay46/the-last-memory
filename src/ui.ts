// DOM UI: menu, loading, HUD, pause, journal, subtitles, toasts, chapter cards.
export interface UIHandlers {
  onBegin: () => void;
  onResume: () => void;
  onRestart: () => void;
  onSensitivity: (v: number) => void;
  onVolume: (v: number) => void;
}

function el<T extends HTMLElement>(id: string): T {
  const e = document.getElementById(id);
  if (!e) throw new Error(`Missing DOM element: #${id}`);
  return e as T;
}

interface SubtitleLine {
  speaker: string;
  text: string;
}

export class UI {
  private subtitleQueue: SubtitleLine[] = [];
  private subtitleTimer: number | null = null;
  private toastTimer: number | null = null;
  private chapterTimer: number | null = null;

  constructor(private h: UIHandlers) {
    el<HTMLButtonElement>('btn-begin').addEventListener('click', () => this.h.onBegin());
    el<HTMLButtonElement>('btn-how').addEventListener('click', () => {
      el('howto').classList.toggle('hidden');
    });
    el<HTMLButtonElement>('btn-resume').addEventListener('click', () => this.h.onResume());
    el<HTMLButtonElement>('btn-restart').addEventListener('click', () => this.h.onRestart());
    el<HTMLButtonElement>('btn-journal-close').addEventListener('click', () => this.hideJournal());
    for (const id of ['opt-sensitivity', 'opt-sensitivity-2']) {
      el<HTMLInputElement>(id).addEventListener('input', (e) => {
        const v = Number((e.target as HTMLInputElement).value);
        this.syncSensitivity(v);
        this.h.onSensitivity(v);
      });
    }
    for (const id of ['opt-volume', 'opt-volume-2']) {
      el<HTMLInputElement>(id).addEventListener('input', (e) => {
        const v = Number((e.target as HTMLInputElement).value);
        this.syncVolume(v);
        this.h.onVolume(v);
      });
    }
  }

  private syncSensitivity(v: number): void {
    for (const id of ['opt-sensitivity', 'opt-sensitivity-2']) el<HTMLInputElement>(id).value = String(v);
  }

  private syncVolume(v: number): void {
    for (const id of ['opt-volume', 'opt-volume-2']) el<HTMLInputElement>(id).value = String(v);
  }

  // ---------------------------------------------------------- overlays
  showMenu(): void {
    el('menu').classList.remove('hidden');
    el('hud').classList.add('hidden');
  }

  hideMenu(): void {
    el('menu').classList.add('hidden');
  }

  showLoading(): void {
    el('loading').classList.remove('hidden');
  }

  hideLoading(): void {
    el('loading').classList.add('hidden');
  }

  setProgress(pct: number, label: string): void {
    el('progress-bar').style.width = `${pct}%`;
    el('progress-label').textContent = label;
  }

  showHUD(): void {
    el('hud').classList.remove('hidden');
  }

  showPause(): void {
    el('pause').classList.remove('hidden');
  }

  hidePause(): void {
    el('pause').classList.add('hidden');
  }

  showPuzzle(): void {
    el('puzzle1').classList.remove('hidden');
  }

  hidePuzzle(): void {
    el('puzzle1').classList.add('hidden');
  }

  showJournal(foundIds: string[], all: { id: string; name: string; room: string }[]): void {
    const list = el('journal-list');
    list.innerHTML = '';
    for (const f of all) {
      const li = document.createElement('li');
      if (foundIds.includes(f.id)) {
        li.innerHTML = `<b>${f.id}</b> — ${f.name} <span class="dim">(${f.room})</span>`;
      } else {
        li.innerHTML = `<b>${f.id}</b> — ??? <span class="dim">(${f.room})</span>`;
      }
      list.appendChild(li);
    }
    el('journal').classList.remove('hidden');
  }

  hideJournal(): void {
    el('journal').classList.add('hidden');
  }

  get journalVisible(): boolean {
    return !el('journal').classList.contains('hidden');
  }

  get puzzleVisible(): boolean {
    return !el('puzzle1').classList.contains('hidden');
  }

  // ---------------------------------------------------------- HUD bits
  setObjective(text: string): void {
    el('objective-text').textContent = text;
  }

  setFragmentCount(n: number): void {
    el('fragment-count').textContent = String(n);
  }

  showInteractPrompt(label: string | null): void {
    const p = el('interact-prompt');
    if (label) {
      el('interact-label').textContent = label;
      p.classList.remove('hidden');
    } else {
      p.classList.add('hidden');
    }
  }

  chapterCard(title: string, sub: string): void {
    const card = el('chapter-card');
    el('chapter-title').textContent = title;
    el('chapter-sub').textContent = sub;
    card.classList.remove('hidden');
    if (this.chapterTimer) window.clearTimeout(this.chapterTimer);
    this.chapterTimer = window.setTimeout(() => card.classList.add('hidden'), 3400);
  }

  toast(msg: string, ms = 3200): void {
    const t = el('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => t.classList.add('hidden'), ms);
  }

  // ---------------------------------------------------------- subtitles
  queueDialogue(lines: { speaker: string; text: string }[]): void {
    this.subtitleQueue.push(...lines);
    if (this.subtitleTimer === null) this.nextSubtitle();
  }

  private nextSubtitle(): void {
    const line = this.subtitleQueue.shift();
    const sub = el('subtitle');
    if (!line) {
      sub.classList.add('hidden');
      this.subtitleTimer = null;
      return;
    }
    el('subtitle-speaker').textContent = line.speaker;
    el('subtitle-text').textContent = line.text;
    sub.classList.remove('hidden');
    this.subtitleTimer = window.setTimeout(() => this.nextSubtitle(), 4600);
  }
}
