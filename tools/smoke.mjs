// Headless smoke test + screenshots for THE LAST MEMORY (CDP, no deps).
// Usage: node tools/smoke.mjs [shots...]
//   Serves dist/ on 4173 (expects `vite preview` running or starts python
//   http.server), drives headless chromium via CDP, clicks Begin, waits for
//   the GLB upgrades, reads asset reports, teleports the camera and
//   screenshots. Exits non-zero if any console/page error or failed request
//   appears, or if any of the 4 GLB slots did not swap to GLB. The bed slot
//   is intentionally procedural (four-poster + red curtains + lantern
//   garland) — reverted from the CC0 GLB bed 2026-12-04 by user decision,
//   so the test expects its last report source to be 'procedural'.
import { spawn, execSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = process.env.CHROME_BIN ||
  `${process.env.HOME}/.cache/ms-playwright/chromium-1187/chrome-linux/chrome`;
const PORT = 9223;
const GAME_URL = 'http://127.0.0.1:4173/';
const SHOTS = process.argv.slice(2);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(path) {
  const res = await fetch(`http://127.0.0.1:${PORT}${path}`);
  return res.json();
}

function startChrome() {
  const p = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    `--remote-debugging-port=${PORT}`, '--window-size=1280,800',
    '--user-data-dir=/tmp/cc0/chrome-profile', 'about:blank',
  ], { stdio: 'ignore' });
  return p;
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
      } else if (m.method) {
        this.events.push(m);
      }
    };
  }
  ready() { return new Promise((r) => { this.ws.onopen = r; }); }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails).slice(0, 500));
    return r.result.value;
  }
  async shot(path) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path, Buffer.from(r.data, 'base64'));
  }
}

const errors = [];
const warnings = [];
const failedReqs = [];

async function main() {
  // 1. Static server for dist/ (vite preview if free, else python).
  let server;
  try {
    execSync('curl -sf http://127.0.0.1:4173/ -o /dev/null', { stdio: 'ignore' });
    console.log('server: already up on 4173');
  } catch {
    server = spawn('python3', ['-m', 'http.server', '4173', '--directory', 'dist'], { cwd: process.cwd(), stdio: 'ignore' });
    await sleep(1200);
  }

  const chrome = startChrome();
  try {
    // Wait for DevTools endpoint.
    let version = null;
    for (let i = 0; i < 30; i++) {
      try { version = await getJson('/json/version'); break; } catch { await sleep(500); }
    }
    if (!version) throw new Error('chrome DevTools endpoint never came up');
    const targets = await getJson('/json/list');
    const page = targets.find((t) => t.type === 'page');
    const cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.ready();
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable');

    await cdp.send('Page.navigate', { url: GAME_URL });
    await sleep(3500);

    // Drain events into error buckets.
    const drain = () => {
      for (const ev of cdp.events.splice(0)) {
        if (ev.method === 'Runtime.exceptionThrown') {
          errors.push('exception: ' + JSON.stringify(ev.params.exceptionDetails).slice(0, 300));
        } else if (ev.method === 'Runtime.consoleAPICalled' && (ev.params.type === 'error' || ev.params.type === 'warning')) {
          const text = (ev.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
          (ev.params.type === 'error' ? errors : warnings).push(`${ev.params.type}: ${text}`.slice(0, 300));
        } else if (ev.method === 'Network.responseReceived' && ev.params.response.status >= 400) {
          failedReqs.push(`${ev.params.response.status} ${ev.params.response.url}`);
        } else if (ev.method === 'Network.loadingFailed') {
          failedReqs.push(`loadingFailed ${ev.params.errorText}`);
        }
      }
    };
    drain();

    const state = await cdp.eval(`window.__game ? __game.state : 'NO GAME'`);
    console.log('state after load:', state);
    if (state !== 'menu') throw new Error('expected menu state, got ' + state);

    // Begin the game (clicks through menu -> loading -> playing).
    await cdp.eval(`document.getElementById('btn-begin').click()`);
    let playing = false;
    for (let i = 0; i < 20; i++) {
      await sleep(500);
      if ((await cdp.eval(`__game.state`)) === 'playing') { playing = true; break; }
    }
    console.log('reached playing:', playing);
    if (!playing) throw new Error('game never reached playing state');

    // Wait for the async GLB upgrades (sequential loop + slow SwiftShader
    // frames: poll until every wanted slot has its final report, max ~30 s).
    let reports;
    for (let i = 0; i < 30; i++) {
      await sleep(1000);
      reports = await cdp.eval(`JSON.stringify(__game.world.assetReports)`);
      const parsed = JSON.parse(reports);
      // Manifest slots get 2 reports (procedural from buildRooms, then the
      // GLB upgrade); the tape recorder gets 1 (its upgrade only).
      const done = ['sofa', 'shelf', 'wardrobe', 'bedroom-bookshelf'].every(
        (id) => parsed.filter((x) => x.slotId === id).length >= 2,
      ) && parsed.some((x) => x.slotId === 'tape-recorder');
      if (done) break;
    }
    drain();
    console.log('asset reports:\n' + JSON.stringify(JSON.parse(reports), null, 1));
    const parsed = JSON.parse(reports);
    // The reports array holds one entry per build() call: buildRooms pushes
    // a procedural report for every slot first, then the async GLB upgrade
    // pushes a second report for the same slot — the LAST one wins.
    const lastReport = (id) => [...parsed].reverse().find((x) => x.slotId === id);
    const wanted = ['sofa', 'shelf', 'bed', 'wardrobe', 'tape-recorder', 'bedroom-bookshelf'];
    for (const id of wanted) {
      const r = lastReport(id);
      if (!r) { errors.push(`no report for slot ${id}`); continue; }
      console.log(`${id}: source=${r.source} tris=${r.triangles} fileKB=${r.fileKB} withinBudget=${r.withinBudget} warnings=${JSON.stringify(r.warnings)}`);
      // Bed is intentionally procedural (four-poster) — see header note.
      const expected = id === 'bed' ? 'procedural' : 'glb';
      if (r.source !== expected) errors.push(`slot ${id} source=${r.source}, expected ${expected}`);
      if (!r.withinBudget) errors.push(`slot ${id} over budget`);
    }

    // Reach Chapter 2 the game's own way: mark Puzzle 1 solved (Week 2's
    // E2E already proved the real solve 26/26) and walk into the Living
    // Room — the tick's chapter trigger fires on its own.
    await cdp.eval(`__game.puzzle1Solved = true; __game.player.teleport(2.3, 0.2, 0)`);
    let chapter = 1;
    for (let i = 0; i < 20; i++) {
      await sleep(500);
      chapter = await cdp.eval(`__game.chapter`);
      if (chapter >= 2) break;
    }
    console.log('chapter after entering Living Room:', chapter);
    if (chapter < 2) errors.push('chapter never advanced to 2');

    // Tape recorder interactable still works: aim dead-centre at it and press E.
    // (Headless SwiftShader renders ~1 frame/sec, so poll for the target
    // instead of trusting a fixed sleep.)
    let target = null;
    for (let i = 0; i < 20; i++) {
      await sleep(500);
      target = await cdp.eval(`__game.currentTarget ? __game.currentTarget.id : null`);
      if (target) break;
    }
    console.log('aimed target at recorder:', target);
    if (target === 'tape-recorder') {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'e', code: 'KeyE', windowsVirtualKeyCode: 69 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'e', code: 'KeyE', windowsVirtualKeyCode: 69 });
      await sleep(800);
      const st2 = await cdp.eval(`__game.state`);
      console.log('state after E on recorder:', st2);
      if (st2 !== 'puzzle2') errors.push(`pressing E on recorder gave state ${st2}, expected puzzle2`);
      // Close Puzzle 2 with Escape to return to playing.
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(500);
      console.log('state after Escape:', await cdp.eval(`__game.state`));
    } else {
      errors.push(`aiming at recorder gave target ${target}`);
    }

    // Screenshots: living room wide, bedroom wide, boombox close-up, bed close-up,
    // and a second bedroom angle from the NE corner (density pass check).
    mkdirSync('screenshots', { recursive: true });
    const views = [
      ['screenshots/ref-cc0-living.png', 3.2, 3.8, 0.785],
      ['screenshots/ref-cc0-bedroom.png', 5.5, 3.5, -0.785],
      ['screenshots/ref-cc0-boombox.png', 2.3, 0.3, 0],
      ['screenshots/ref-cc0-bed.png', 8.2, 0.6, 0],
      ['screenshots/ref-cc0-bedroom-c.png', 11.0, 4.2, 0.96],
    ];
    for (const [path, x, z, yaw] of views) {
      await cdp.eval(`__game.player.teleport(${x}, ${z}, ${yaw})`);
      await sleep(3000); // let a slow SwiftShader frame render the new view
      await cdp.shot(path);
      console.log('shot:', path);
    }
    drain();

    console.log('\nconsole errors:', errors.length ? errors : 'none');
    console.log('console warnings:', warnings.length ? warnings.slice(0, 8) : 'none');
    console.log('failed requests:', failedReqs.length ? failedReqs : 'none');
    if (errors.length > 0 || failedReqs.length > 0) {
      console.log('SMOKE TEST: FAIL');
      process.exitCode = 1;
    } else {
      console.log('SMOKE TEST: PASS');
    }
  } finally {
    chrome.kill();
    if (server) server.kill();
  }
}

main().catch((e) => { console.error('harness error:', e); process.exit(1); });
