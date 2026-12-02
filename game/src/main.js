// SHARDSTORM entry point: owns the screens (title, playing, game over),
// the frame loop, and the deterministic screenshot scenes the maker uses
// (?shot=start|play|end&seed=N) to capture real renders of the game.

import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { makeRandom } from './random.js';
import { drawWorld, drawTitle, drawGameOver } from './render.js';
import { VIEW, FOES } from './config.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

const random = makeRandom(20261201 + seed);
const world = createWorld(random);
const input = createInput(canvas);
const audio = createAudio();

let state = 'title'; // 'title' | 'playing' | 'over'
let paused = false;

// Arrange a believable mid-game scene for the "play" screenshot: wave 3,
// two hull plates left, a chain running, and every kind of foe on screen.
function arrangePlayScene() {
  world.startRun();
  world.wave = 3;
  world.waveState = 'active';
  world.score = 4875;
  world.hull = 2;
  world.combo = 9;
  world.comboTimer = 1.7;
  const ship = world.ship;
  ship.x = VIEW.width * 0.44;
  ship.y = VIEW.height * 0.62;
  ship.aim = -0.7;
  ship.shield = 0;
  const place = (kind, x, y, vx, vy, rotation) => {
    const spec = FOES[kind];
    world.foes.push({
      kind, x, y, vx, vy,
      radius: spec.radius, hp: kind === 'bulwark' ? 3 : spec.hp, maxHp: spec.hp,
      points: spec.points, spin: spec.spin, rotation, grazed: kind === 'darter', wobble: 1,
    });
  };
  place('bulwark', 238, 322, 12, 10, 0.4);
  place('splinter', 300, 210, 26, 18, 0.9);
  place('splinter', 520, 528, -14, -18, 2.8);
  place('splinter', 760, 430, -30, -8, 2.1);
  place('splinter', 210, 470, 18, -22, 1.5);
  place('darter', 560, 130, -60, 30, 0.2);
  place('darter', 830, 300, -48, 10, 1.1);
  for (let i = 0; i < 3; i++) {
    world.shots.push({
      x: ship.x + Math.cos(ship.aim) * (60 + i * 52),
      y: ship.y + Math.sin(ship.aim) * (60 + i * 52),
      vx: Math.cos(ship.aim) * 640,
      vy: Math.sin(ship.aim) * 640,
      life: 0.8,
    });
  }
  world.floaters.push({ x: 660, y: 168, text: '+300', color: '#ffe95e', life: 0.8, maxLife: 0.9 });
}

function arrangeEndScene() {
  arrangePlayScene();
  world.foes = world.foes.slice(0, 3);
  world.shots = [];
  world.ship.alive = false;
  world.hull = 0;
  world.score = 12340;
  world.wave = 6;
  state = 'over';
}

if (shotMode === 'play') { arrangePlayScene(); state = 'playing'; }
else if (shotMode === 'end') { arrangeEndScene(); }
else if (shotMode === 'start') { world.best = 12340; state = 'title'; }

function startRun() {
  world.startRun();
  state = 'playing';
  paused = false;
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
  last = now;

  if (input.wasPressed('KeyM')) audio.toggleMute();

  if (state === 'title') {
    if (input.wasPressed('Enter', 'Space') || input.wasPressed('MouseDown')) {
      audio.unlock();
      startRun();
    }
    world.time += dt;
    drawTitle(ctx, world);
  } else if (state === 'playing') {
    if (input.wasPressed('KeyP')) paused = !paused;
    if (!paused) {
      const events = world.update(dt, input, shotMode ? null : audio);
      if (events.some((e) => e.type === 'gameOver')) {
        world.best = Math.max(world.best, world.score);
        state = 'over';
      }
    }
    drawWorld(ctx, world, 'playing', audio.muted);
    if (paused) {
      ctx.fillStyle = 'rgba(4,6,18,0.5)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.font = '800 34px system-ui, sans-serif';
      ctx.fillStyle = '#eaf6ff';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED — P TO RESUME', VIEW.width / 2, VIEW.height / 2);
    }
  } else if (state === 'over') {
    world.time += dt;
    if (input.wasPressed('KeyR', 'Enter') || input.wasPressed('MouseDown')) {
      audio.unlock();
      startRun();
    }
    drawGameOver(ctx, world);
  }

  input.endFrame();
}

// In screenshot mode the scene must settle identically every load: step a
// fixed number of fixed-length frames, then flag readiness for the camera.
if (shotMode) {
  for (let i = 0; i < 24; i++) {
    if (state === 'playing') world.update(1 / 60, { axis: () => ({ x: 0, y: 0 }), mouse: { x: world.ship.x + 220, y: world.ship.y - 160, down: false }, isDown: () => false }, null);
    else world.time += 1 / 60;
  }
  if (state === 'title') drawTitle(ctx, world);
  else if (state === 'over') drawGameOver(ctx, world);
  else drawWorld(ctx, world, 'playing', false);
  window.__shotReady = true;
} else {
  requestAnimationFrame((now) => { last = now; requestAnimationFrame(loop); });
}
