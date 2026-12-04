// Web Audio API: placeholder ambience + SFX. No audio files, no network.
// Week 3 replaces this with mixed ElevenLabs voice-over + sound design.
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambience: { osc: OscillatorNode; gain: GainNode } | null = null;
  private volume = 0.6;

  /** Must be called from a user gesture (menu button). */
  init(): void {
    if (this.ctx) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
    this.startAmbience();
  }

  setVolume(v: number): void {
    this.volume = v;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  resume(): void {
    void this.ctx?.resume();
  }

  private startAmbience(): void {
    if (!this.ctx || !this.master) return;
    // Very low two-oscillator drone: a house breathing.
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 55;
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 55.7;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc2.start();
    this.ambience = { osc, gain };
  }

  private blip(freq: number, dur: number, type: OscillatorType, vol: number): void {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur);
  }

  click(): void { this.blip(660, 0.08, 'triangle', 0.12); }
  pickup(): void { this.blip(880, 0.18, 'sine', 0.16); this.blip(1320, 0.22, 'sine', 0.08); }
  puzzleSnap(): void { this.blip(523, 0.12, 'triangle', 0.14); }
  puzzleSolved(): void {
    [523, 659, 784, 1046].forEach((f, i) => {
      window.setTimeout(() => this.blip(f, 0.35, 'sine', 0.12), i * 110);
    });
  }
  doorUnlock(): void { this.blip(220, 0.3, 'sawtooth', 0.06); this.blip(330, 0.4, 'sawtooth', 0.05); }
  error(): void { this.blip(160, 0.15, 'square', 0.06); }

  /** Placeholder recording playback (Week 2). Week 3: real ElevenLabs VO. */
  playRecording(id: 'A' | 'B'): void {
    if (id === 'A') {
      // Warm, rising — Eleanor's voice, hopeful.
      [523, 659, 784, 659].forEach((f, i) => {
        window.setTimeout(() => this.blip(f, 0.4, 'sine', 0.1), i * 260);
      });
    } else {
      // Cold, falling — The Voice, certain.
      [392, 370, 330, 294].forEach((f, i) => {
        window.setTimeout(() => this.blip(f, 0.4, 'triangle', 0.09), i * 260);
      });
    }
  }
}
