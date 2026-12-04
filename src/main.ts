import { Game } from './game';

const canvas = document.getElementById('game-canvas');
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Missing #game-canvas');
}

const game = new Game(canvas);
game.start();

// Dev handle for quick checks (e.g. headless smoke tests).
(window as unknown as { __game: Game }).__game = game;
