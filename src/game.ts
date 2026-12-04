import * as THREE from 'three';
import { World, type Door, type Interactable } from './world';
import { Player } from './player';
import { FragmentTracker, FRAGMENTS } from './fragments';
import { PLACEHOLDER_DIALOGUE } from './data/dialogue';
import { AudioEngine } from './audio';
import { Puzzle1 } from './puzzle1';
import { UI } from './ui';

type GameState = 'menu' | 'loading' | 'playing' | 'puzzle' | 'paused' | 'journal';

const INTERACT_RANGE = 3.4;

/** THE LAST MEMORY — Week 1 foundation build. */
export class Game {
  private renderer: THREE.WebGLRenderer;
  private world: World;
  private player: Player;
  private ui: UI;
  private audio = new AudioEngine();
  private fragments = new FragmentTracker();
  private puzzle1: Puzzle1;
  private state: GameState = 'menu';
  private raycaster = new THREE.Raycaster();
  private lastTime = 0;
  private currentTarget: Interactable | null = null;
  private chapter = 1;
  private puzzle1Solved = false;
  private livingRoomEntered = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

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

    // World callbacks.
    this.world.onArchiveInteract = () => this.openPuzzle1();
    this.world.onFragmentInteract = (frag) => this.collectFragment(frag.id);
    this.world.onDoorInteract = (door) => this.handleDoor(door);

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
    } else if (this.state === 'journal') {
      if (e.code === 'Escape') this.toggleJournal();
    } else if (this.state === 'paused') {
      if (e.code === 'Escape') this.resume();
    }
  }

  private toggleJournal(): void {
    if (this.state === 'playing') {
      this.state = 'journal';
      document.exitPointerLock();
      this.ui.showJournal(this.fragments.foundIds, FRAGMENTS);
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
  }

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
        this.ui.setObjective('Explore the Living Room. (Chapter 2 content arrives in Week 2.)');
        this.ui.queueDialogue(PLACEHOLDER_DIALOGUE.livingRoomEnter);
      }
    }
    this.world.update(dt);
    this.renderer.render(this.world.scene, this.player.camera);
  }
}
