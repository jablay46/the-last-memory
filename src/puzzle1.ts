// Puzzle 1 — Memory Reconstruction (Chapter 1 gate; opens the Living Room).
// 3 photo pieces (100x100 squares cut from a 300x100 panoramic photograph),
// drag-and-drop into snap slots, click to rotate 90°. A piece only snaps when
// it is in its own slot AND rotated to 0°.

const PHOTO_SVG = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="100" viewBox="0 0 300 100">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#647C8E"/><stop offset="1" stop-color="#DDD5C5"/></linearGradient></defs>
<rect width="300" height="100" fill="url(#sky)"/>
<circle cx="252" cy="24" r="14" fill="#C89B65"/>
<path d="M0 78 Q60 58 130 74 T300 70 V100 H0 Z" fill="#51483E"/>
<path d="M0 88 Q90 72 180 84 T300 82 V100 H0 Z" fill="#3a2f26"/>
<rect x="118" y="42" width="64" height="40" fill="#51483E"/>
<path d="M110 44 L150 20 L190 44 Z" fill="#2a211a"/>
<rect x="142" y="58" width="16" height="24" fill="#C89B65"/>
<rect x="124" y="50" width="12" height="12" fill="#DDD5C5"/>
<rect x="164" y="50" width="12" height="12" fill="#DDD5C5"/>
<rect x="52" y="58" width="6" height="24" fill="#51483E"/>
<circle cx="55" cy="48" r="16" fill="#647C8E"/>
<circle cx="42" cy="56" r="10" fill="#647C8E"/>
<rect x="222" y="60" width="5" height="20" fill="#51483E"/>
<circle cx="224" cy="52" r="12" fill="#647C8E"/>
</svg>`);

export const PHOTO_URL = `url("data:image/svg+xml,${PHOTO_SVG}")`;

interface PieceState {
  index: number;
  rotation: number; // 0 | 90 | 180 | 270
  placedSlot: number | null;
  el: HTMLDivElement;
}

export class Puzzle1 {
  private pieces: PieceState[] = [];
  private placed = 0;
  private solved = false;
  private drag: {
    piece: PieceState;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null = null;

  constructor(
    private boardEl: HTMLElement,
    private trayEl: HTMLElement,
    private statusEl: HTMLElement,
    private onSolved: () => void,
  ) {}

  open(): void {
    if (this.solved) return;
    this.buildPieces();
    this.updateStatus();
  }

  close(): void {
    this.drag = null;
  }

  get isSolved(): boolean {
    return this.solved;
  }

  private buildPieces(): void {
    if (this.pieces.length > 0) return; // keep state across re-opens
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    for (const index of order) {
      const el = document.createElement('div');
      el.className = 'puzzle-piece';
      el.style.backgroundImage = PHOTO_URL;
      el.style.backgroundSize = '300px 100px';
      el.style.backgroundPosition = `${-index * 100}px 0`;
      el.dataset.index = String(index);
      const rotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
      const piece: PieceState = { index, rotation, placedSlot: null, el };
      this.applyRotation(piece);
      this.attachPointer(piece);
      this.trayEl.appendChild(el);
      this.pieces.push(piece);
    }
  }

  private applyRotation(p: PieceState): void {
    p.el.style.transform = `rotate(${p.rotation}deg)`;
  }

  private attachPointer(p: PieceState): void {
    p.el.addEventListener('pointerdown', (e) => {
      if (this.solved || p.placedSlot !== null) return;
      e.preventDefault();
      const r = p.el.getBoundingClientRect();
      this.drag = {
        piece: p,
        offsetX: e.clientX - r.left,
        offsetY: e.clientY - r.top,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      };
      p.el.classList.add('dragging');
      p.el.style.left = `${e.clientX - this.drag.offsetX}px`;
      p.el.style.top = `${e.clientY - this.drag.offsetY}px`;
      document.body.appendChild(p.el);
    });
  }

  /** Wire document-level pointermove/pointerup once (call from Game). */
  bindDocument(): void {
    document.addEventListener('pointermove', (e) => {
      const d = this.drag;
      if (!d) return;
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) d.moved = true;
      if (!d.moved) return;
      d.piece.el.style.left = `${e.clientX - d.offsetX}px`;
      d.piece.el.style.top = `${e.clientY - d.offsetY}px`;
    });
    document.addEventListener('pointerup', (e) => {
      const d = this.drag;
      if (!d) return;
      this.drag = null;
      const p = d.piece;
      p.el.classList.remove('dragging');
      if (!d.moved) {
        // Click (no drag) → rotate 90°. Movement alone decides: no time
        // limit, so a slow device (or a slow frame) can never turn a click
        // into a drag.
        p.rotation = (p.rotation + 90) % 360;
        this.applyRotation(p);
        p.el.style.left = '';
        p.el.style.top = '';
        this.trayEl.appendChild(p.el);
        return;
      }
      const slot = this.slotAt(e.clientX, e.clientY);
      if (slot !== null && slot.dataset.slot === String(p.index) && p.rotation === 0) {
        this.snap(p, slot);
      } else {
        // Wrong slot, wrong rotation, or no slot → back to the tray.
        p.el.style.left = '';
        p.el.style.top = '';
        this.trayEl.appendChild(p.el);
      }
    });
  }

  private slotAt(x: number, y: number): HTMLElement | null {
    for (const slot of this.boardEl.querySelectorAll<HTMLElement>('.puzzle-slot')) {
      const r = slot.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        if (slot.querySelector('.puzzle-piece')) return null; // occupied
        return slot;
      }
    }
    return null;
  }

  private snap(p: PieceState, slot: HTMLElement): void {
    p.placedSlot = Number(slot.dataset.slot);
    p.el.style.left = '';
    p.el.style.top = '';
    p.el.style.transform = 'rotate(0deg)';
    p.el.style.cursor = 'default';
    slot.appendChild(p.el);
    slot.classList.add('filled');
    this.placed += 1;
    this.updateStatus();
    if (this.placed === 3) {
      this.solved = true;
      this.boardEl.classList.add('solved');
      this.statusEl.textContent = 'The photograph is whole again.';
      window.setTimeout(() => this.onSolved(), 900);
    }
  }

  private updateStatus(): void {
    this.statusEl.textContent = `Pieces placed: ${this.placed} / 3`;
  }

  reset(): void {
    this.pieces = [];
    this.placed = 0;
    this.solved = false;
    this.trayEl.innerHTML = '';
    this.boardEl.querySelectorAll('.puzzle-slot').forEach((s) => {
      s.classList.remove('filled');
      s.innerHTML = '';
    });
    this.boardEl.classList.remove('solved');
  }
}
