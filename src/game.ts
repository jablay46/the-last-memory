import * as THREE from 'three';
import { World, type Door, type Interactable } from './world';
import { Player } from './player';
import { FragmentTracker, FRAGMENTS } from './fragments';
import { PLACEHOLDER_DIALOGUE } from './data/dialogue';
import { AudioEngine } from './audio';
import { Puzzle1 } from './puzzle1';
import { Puzzle2 } from './puzzle2';
import { EndingState, type RecordingId } from './ending';
import { UI, type JournalState } from './ui';

type GameState = 'menu' | 'loading' | 'playing' | 'puzzle' | 'puzzle2' | 'trust' | 'paused' | 'journal';

const INTERACT_RANGE = 3.4;

/** THE LAST MEMORY — Week 2 build: Chapter 2 playable, Puzzle 2 + trust decision. */
export class Game {
  private renderer: THREE.WebGLRenderer;
  private world: World;
  private player: Player;
  private ui: UI;
  private audio = new AudioEngine();
  private fragments = new FragmentTracker();
  private ending = new EndingState();
  private puzzle1: Puzzle1;
  private puzzle2: Puzzle2;
  private state: GameState = 'menu';
  private raycaster = new THREE.Raycaster();
  private lastTime = 0;
  private currentTarget: Interactable | null = null;
  private chapter = 1;
  private puzzle1Solved = false;
  private livingRoomEntered = false;
  private puzzle2Opened = false;
  private chapter2Complete = false;
  private trustOffered = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Warm filmic tone mapping: softens the flat CG look, keeps the warm
    // lamp light and cool moonlight distinct instead of muddy.
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.world = new World();
    this.player = new Player(canvas);
    this.world.scene.add(this.player.camera);

    this.ui = new UI({
      onBegin: () => this.begin(),
      onResume: () => this.resume(),
      onRestart: () => this.restartChapter(),
      onSensitivity: (v) => { this.player.sensitivity = v; },
      onVolume: (v) => this.audio.setVolume(v),
    });

    this.puzzle1 = new Puzzle1(
      document.getElementById('puzzle-board')!,
      document.getElementById('puzzle-tray')!,
      document.getElementById('puzzle-status')!,
      () => this.onPuzzle1Solved(),
    );
    this.puzzle1.bindDocument();
    document.getElementById('btn-puzzle-close')!.addEventListener('click', () => this.closePuzzle());

    this.puzzle2 = new Puzzle2(
      document.getElementById('puzzle2')!,
      document.getElementById('puzzle2-status')!,
      (id) => this.onPuzzle2Heard(id),
      (id) => this.onPuzzle2Chosen(id),
      (id) => this.audio.playRecording(id),
    );
    document.getElementById('btn-puzzle2-close')!.addEventListener('click', () => this.closePuzzle2());
    document.getElementById('btn-trust-yes')!.addEventListener('click', () => this.decideTrust(true));
    document.getElementById('btn-trust-no')!.addEventListener('click', () => this.decideTrust(false));

    // World callbacks.
    this.world.onArchiveInteract = () => this.openPuzzle1();
    this.world.onFragmentInteract = (frag) => this.collectFragment(frag.id);
    this.world.onDoorInteract = (door) => this.handleDoor(door);
    this.world.onTapeRecorderInteract = () => this.openPuzzle2();

    // Input.
    document.addEventListener('keydown', (e) => this.onKeyDown(e));
    document.addEventListener('pointerlockchange', () => this.onLockChange());
    window.addEventListener('resize', () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.ui.showMenu();
    this.ui.setObjective('Press Begin when you are ready.');
    this.ui.setFragmentCount(0);
  }

  start(): void {
    this.renderer.setAnimationLoop((time) => this.tick(time));
  }

  // ------------------------------------------------------------ flow
  private begin(): void {
    if (this.state !== 'menu') return;
    this.state = 'loading';
    this.audio.init();
    this.audio.resume();
    this.ui.hideMenu();
    this.ui.showLoading();
    const steps: [number, string][] = [
      [15, 'Warming the lights'],
      [38, 'Dusting the Entrance'],
      [62, 'Winding the Memory Archive'],
      [84, 'Listening for The Voice'],
      [100, 'The door is open'],
    ];
    steps.forEach(([pct, label], i) => {
      window.setTimeout(() => this.ui.setProgress(pct, label), i * 320);
    });
    window.setTimeout(() => this.startPlaying(), steps.length * 320 + 350);
  }

  private startPlaying(): void {
    this.ui.hideLoading();
    this.ui.showHUD();
    this.state = 'playing';
    this.player.requestLock();
    this.ui.chapterCard('CHAPTER 1', 'The Arrival — Entrance');
    this.ui.setObjective('Explore the Entrance. Find the Memory Archive.');
    this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.intro);
  }

  private pause(): void {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.ui.showPause();
  }

  private resume(): void {
    if (this.state !== 'paused') return;
    this.ui.hidePause();
    this.state = 'playing';
    this.player.requestLock();
    this.audio.resume();
  }

  private restartChapter(): void {
    this.ui.hidePause();
    this.player.resetToSpawn();
    this.state = 'playing';
    this.player.requestLock();
    this.ui.toast('Chapter restarted. The house remembers where you left off.');
  }

  private onLockChange(): void {
    // Esc exits pointer lock automatically → pause (only while playing).
    if (!this.player.locked && this.state === 'playing') this.pause();
  }

  // ------------------------------------------------------------ input
  private onKeyDown(e: KeyboardEvent): void {
    if (e.code === 'Tab') {
      if (this.state === 'playing' || this.state === 'journal') {
        e.preventDefault();
        this.toggleJournal();
      }
      return;
    }
    if (this.state === 'playing') {
      if (e.code === 'KeyE') this.interact();
      else if (e.code === 'KeyF') {
        const on = this.player.toggleFlashlight();
        this.ui.toast(on ? 'Flashlight on.' : 'Flashlight off.', 1400);
      } else if (e.code === 'KeyQ') this.tryArchiveFromAnywhere();
    } else if (this.state === 'puzzle') {
      if (e.code === 'Escape') this.closePuzzle();
    } else if (this.state === 'puzzle2') {
      if (e.code === 'Escape') this.closePuzzle2();
    } else if (this.state === 'trust') {
      // Mandatory decision — Esc does nothing. Answer The Voice.
    } else if (this.state === 'journal') {
      if (e.code === 'Escape') this.toggleJournal();
    } else if (this.state === 'paused') {
      if (e.code === 'Escape') this.resume();
    }
  }

  private journalState(): JournalState {
    const snap = this.ending.snapshot();
    return {
      foundIds: this.fragments.foundIds,
      allFragments: FRAGMENTS,
      heard: snap.heard,
      recordingChoice: snap.recordingChoice,
      trustedTheVoice: snap.trustedTheVoice,
      endings: snap.endings,
      guard: snap.guard,
    };
  }

  private toggleJournal(): void {
    if (this.state === 'playing') {
      this.state = 'journal';
      document.exitPointerLock();
      this.ui.showJournal(this.journalState());
    } else if (this.state === 'journal') {
      this.ui.hideJournal();
      this.state = 'playing';
      this.player.requestLock();
    }
  }

  // ------------------------------------------------------------ interaction
  private updateTarget(): void {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.player.camera);
    this.raycaster.far = INTERACT_RANGE;
    const objects = this.world.interactables.filter((i) => i.enabled()).map((i) => i.object);
    const hits = this.raycaster.intersectObjects(objects, true);
    let found: Interactable | null = null;
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj) {
        const match = this.world.interactables.find((i) => i.object === obj);
        if (match && match.enabled()) {
          found = match;
          break;
        }
        obj = obj.parent;
      }
    }
    this.currentTarget = found;
    this.ui.showInteractPrompt(found ? found.label : null);
  }

  private interact(): void {
    if (!this.currentTarget) return;
    this.audio.click();
    this.currentTarget.onInteract();
  }

  private tryArchiveFromAnywhere(): void {
    const archive = this.world.interactables.find((i) => i.id === 'archive')!;
    const dist = this.player.camera.position.distanceTo(archive.object.position);
    if (dist <= 4.5) this.openPuzzle1();
    else this.ui.toast('The Memory Archive is in the Entrance, by the north wall.');
  }

  private collectFragment(id: string): void {
    if (!this.fragments.markFound(id)) return;
    this.world.markFragmentCollected(id);
    this.ui.setFragmentCount(this.fragments.count);
    this.audio.pickup();
    const def = FRAGMENTS.find((f) => f.id === id)!;
    this.ui.toast(`Fragment found: ${def.id} — ${def.name}`);
    this.ui.queueDialogue(PLACEHOLDER_DIALOGUE[def.dialogueKey] ?? []);
    this.maybeTriggerTrust();
  }

  // ------------------------------------------------------------ puzzle 1
  private openPuzzle1(): void {
    if (this.puzzle1Solved) {
      this.ui.toast('The Archive is quiet now — the memory is restored.');
      return;
    }
    this.state = 'puzzle';
    document.exitPointerLock();
    this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.archiveIntro);
    this.ui.showPuzzle();
    this.puzzle1.open();
  }

  private closePuzzle(): void {
    if (this.state !== 'puzzle') return;
    this.ui.hidePuzzle();
    this.puzzle1.close();
    this.state = 'playing';
    this.player.requestLock();
  }

  private onPuzzle1Solved(): void {
    this.puzzle1Solved = true;
    this.audio.puzzleSolved();
    const door = this.world.doors.livingRoom;
    door.locked = false;
    this.world.openDoor(door);
    this.audio.doorUnlock();
    this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.puzzleSolved);
    this.ui.setObjective('Enter the Living Room.');
    this.ui.toast('The Living Room door unlocks itself.');
    this.closePuzzle();
  }

  // ------------------------------------------------------------ puzzle 2
  private openPuzzle2(): void {
    if (this.chapter < 2) {
      this.ui.toast('The tape recorder is in the Living Room.');
      return;
    }
    this.state = 'puzzle2';
    document.exitPointerLock();
    if (!this.puzzle2Opened) {
      this.puzzle2Opened = true;
      this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.puzzle2Intro);
    }
    this.ui.showPuzzle2();
    this.puzzle2.open();
  }

  private closePuzzle2(): void {
    if (this.state !== 'puzzle2') return;
    this.ui.hidePuzzle2();
    this.state = 'playing';
    this.player.requestLock();
    // The trust decision fires once P2 is solved (and fragments found) —
    // only after the P2 overlay is closed, so the two overlays never stack.
    this.maybeTriggerTrust();
  }

  private onPuzzle2Heard(id: RecordingId): void {
    // Hearing is not choosing — flags do not change here.
    this.ending.markHeard(id);
  }

  private onPuzzle2Chosen(id: RecordingId): void {
    // The ONLY place discoveredTruth is set. Never touches trustedTheVoice.
    if (!this.ending.chooseRecording(id)) return;
    this.audio.puzzleSolved();
    this.ui.queueDialogue(
      id === 'A' ? PLACEHOLDER_DIALOGUE.recordingChosenA : PLACEHOLDER_DIALOGUE.recordingChosenB,
    );
    this.ui.toast(
      id === 'A'
        ? 'You believe her — she wanted to stay.'
        : 'You believe The Voice — she chose to leave.',
    );
    // Note: the trust decision is offered when the P2 overlay closes
    // (see closePuzzle2), not while it is still open.
  }

  // ------------------------------------------------------------ trust decision
  /** Chapter 2 step 5: fires once P2 is solved AND both Living Room fragments are found. */
  private maybeTriggerTrust(): void {
    if (this.trustOffered || this.chapter < 2) return;
    if (!this.puzzle2.isChosen) return;
    if (!this.fragments.isFound('M03') || !this.fragments.isFound('M04')) return;
    this.trustOffered = true;
    this.state = 'trust';
    document.exitPointerLock();
    this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.trustAsk);
    this.ui.showTrust();
  }

  /** THE SOLE setter of trustedTheVoice. Nothing else in the game calls it. */
  private decideTrust(trust: boolean): void {
    if (this.state !== 'trust') return;
    if (!this.ending.decideTrust(trust)) return;
    this.ui.hideTrust();
    this.state = 'playing';
    this.player.requestLock();
    this.audio.puzzleSolved();
    this.ui.queueDialogue(
      trust ? PLACEHOLDER_DIALOGUE.trustYes : PLACEHOLDER_DIALOGUE.trustNo,
    );
    this.chapter2Complete = true;
    this.ui.setObjective('Chapter 2 complete — the Bedroom waits for Chapter 3.');
    this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.chapter2Complete);
    if (this.ending.isGuardState) {
      // Both decisions made, both flags false: no ending unlocked.
      // Guard only — the game stays playable; Week 3's ending gate
      // consumes availableEndings() and will present the guard there.
      this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.guardState);
      this.ui.toast('No ending is unlocked. The house waits.', 5000);
    } else {
      const names = this.ending
        .availableEndings()
        .map((e) => (e === 'acceptance' ? 'Acceptance' : 'Truth'))
        .join(' + ');
      this.ui.toast(`Unlocked so far: ${names}.`, 4200);
    }
  }

  // ------------------------------------------------------------ doors
  private handleDoor(door: Door): void {
    if (door.open) return;
    if (door.locked) {
      this.audio.error();
      this.ui.toast(door.lockedMessage);
      if (door.id === 'bedroom') this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.bedroomLocked);
      return;
    }
    this.world.openDoor(door);
    this.audio.doorUnlock();
  }

  // ------------------------------------------------------------ debug (tests)
  /** Snapshot for the headless test harness — flags, chapter, puzzle state. */
  debugEnding(): {
    snapshot: ReturnType<EndingState['snapshot']>;
    chapter: number;
    chapter2Complete: boolean;
    puzzle1Solved: boolean;
    puzzle2Chosen: boolean;
    trustOffered: boolean;
  } {
    return {
      snapshot: this.ending.snapshot(),
      chapter: this.chapter,
      chapter2Complete: this.chapter2Complete,
      puzzle1Solved: this.puzzle1Solved,
      puzzle2Chosen: this.puzzle2.isChosen,
      trustOffered: this.trustOffered,
    };
  }

  // ------------------------------------------------------------ loop
  private tick(time: number): void {
    const dt = Math.min(this.lastTime ? (time - this.lastTime) / 1000 : 0.016, 0.05);
    this.lastTime = time;
    if (this.state === 'playing') {
      this.player.update(dt, this.world.colliders);
      this.updateTarget();
      // Chapter 2 trigger: crossing into the Living Room.
      if (!this.livingRoomEntered && this.puzzle1Solved && this.player.camera.position.x > -3.4) {
        this.livingRoomEntered = true;
        this.chapter = 2;
        this.ui.chapterCard('CHAPTER 2', 'The Forgotten — Living Room');
        this.ui.setObjective('Explore the Living Room. Listen to the tape recorder. Find Eleanor\'s fragments.');
        this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.livingRoomEnter);
      }
    }
    this.world.update(dt);
    this.renderer.render(this.world.scene, this.player.camera);
  }
}
