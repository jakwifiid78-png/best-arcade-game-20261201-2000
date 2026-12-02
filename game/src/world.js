// The arena itself: the shardship, its shots, the three kinds of hollow
// foes, and every rule that moves them — spawning waves, steering, hits,
// splits, grazes and the combo chain that pays for flying close.

import { VIEW, SHIP, COMBO, WAVES, FOES } from './config.js';

const TAU = Math.PI * 2;

export function createWorld(random) {
  const world = {
    ship: null,
    shots: [],
    foes: [],
    sparks: [],
    floaters: [],
    stars: [],
    score: 0,
    best: 0,
    hull: SHIP.startHull,
    wave: 0,
    combo: 0,
    comboTimer: 0,
    shake: 0,
    flash: 0,
    waveState: 'intermission', // 'intermission' | 'active' | 'cleared'
    waveTimer: 1.2,
    spawnQueue: [],
    spawnTimer: 0,
    time: 0,
    events: [],
  };

  for (let i = 0; i < 130; i++) {
    world.stars.push({
      x: random.range(0, VIEW.width),
      y: random.range(VIEW.hudHeight, VIEW.height),
      r: random.range(0.6, 2.1),
      bright: random.chance(0.22),
      twinkle: random.range(0, TAU),
    });
  }

  function resetShip() {
    world.ship = {
      x: VIEW.width / 2,
      y: VIEW.height * 0.68,
      vx: 0,
      vy: 0,
      aim: -Math.PI / 2,
      fireTimer: 0,
      shield: SHIP.respawnShieldSeconds,
      alive: true,
      thrust: 0,
    };
  }

  function planWave(n) {
    const queue = [];
    const splinters = WAVES.baseSplinters + (n - 1) * WAVES.splintersPerWave;
    for (let i = 0; i < splinters; i++) queue.push('splinter');
    if (n % WAVES.bulwarkEvery === 0) {
      for (let i = 0; i < Math.floor(n / WAVES.bulwarkEvery); i++) queue.push('bulwark');
    }
    if (n >= WAVES.darterFromWave) {
      for (let i = 0; i < (n - WAVES.darterFromWave + 1) * WAVES.dartersPerWave; i++) queue.push('darter');
    }
    // Shuffle so a wave never arrives in sorted order.
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(random.next() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    return queue;
  }

  function spawnFoe(kind) {
    const spec = FOES[kind];
    const edge = random.int(0, 3);
    let x, y;
    if (edge === 0) { x = random.range(40, VIEW.width - 40); y = VIEW.hudHeight + 24; }
    else if (edge === 1) { x = random.range(40, VIEW.width - 40); y = VIEW.height - 24; }
    else if (edge === 2) { x = 24; y = random.range(VIEW.hudHeight + 40, VIEW.height - 40); }
    else { x = VIEW.width - 24; y = random.range(VIEW.hudHeight + 40, VIEW.height - 40); }
    const tx = VIEW.width / 2 + random.range(-190, 190);
    const ty = VIEW.height / 2 + random.range(-140, 140);
    const angle = Math.atan2(ty - y, tx - x);
    const speed = spec.speed * random.range(0.85, 1.2) * (1 + world.wave * 0.045);
    world.foes.push({
      kind, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: spec.radius,
      hp: spec.hp,
      maxHp: spec.hp,
      points: spec.points,
      spin: spec.spin * (random.chance(0.5) ? 1 : -1),
      rotation: random.range(0, TAU),
      grazed: false,
      wobble: random.range(0, TAU),
    });
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = random.range(0, TAU);
      const s = random.range(speed * 0.25, speed);
      world.sparks.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: random.range(0.25, 0.7),
        maxLife: 0.7,
        color,
        size: random.range(1.4, 3.4),
      });
    }
  }

  function floater(x, y, text, color) {
    world.floaters.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function killFoe(foe) {
    world.combo = Math.min(world.combo + 1, 99);
    world.comboTimer = COMBO.windowSeconds;
    const multiplier = Math.min(1 + Math.floor(world.combo / 4), COMBO.maxMultiplier);
    const gained = foe.points * multiplier;
    world.score += gained;
    floater(foe.x, foe.y - foe.radius - 6, `+${gained}`, '#ffe95e');
    burst(foe.x, foe.y, foe.kind === 'bulwark' ? '#ff9f43' : foe.kind === 'darter' ? '#c86bff' : '#ff5d7a', foe.kind === 'bulwark' ? 26 : 14, 260);
    world.events.push({ type: 'foeDown', multiplier });
    if (foe.kind === 'bulwark') {
      for (let i = 0; i < FOES.bulwark.children; i++) {
        const child = { ...foe };
        const a = random.range(0, TAU);
        child.kind = 'splinter';
        child.radius = FOES.splinter.radius;
        child.hp = 1; child.maxHp = 1;
        child.points = FOES.splinter.points;
        child.x = foe.x + Math.cos(a) * 14;
        child.y = foe.y + Math.sin(a) * 14;
        child.vx = Math.cos(a) * 120;
        child.vy = Math.sin(a) * 120;
        child.grazed = false;
        world.foes.push(child);
      }
    }
  }

  function hitShip() {
    const ship = world.ship;
    burst(ship.x, ship.y, '#40e0ff', 34, 320);
    world.shake = 14;
    world.flash = 0.55;
    world.hull -= 1;
    world.combo = 0;
    world.comboTimer = 0;
    world.events.push({ type: 'shipHit' });
    if (world.hull <= 0) {
      ship.alive = false;
      world.events.push({ type: 'gameOver' });
    } else {
      resetShip();
    }
  }

  world.startRun = () => {
    world.score = 0;
    world.hull = SHIP.startHull;
    world.wave = 0;
    world.combo = 0;
    world.comboTimer = 0;
    world.shots = [];
    world.foes = [];
    world.sparks = [];
    world.floaters = [];
    world.waveState = 'intermission';
    world.waveTimer = 1.0;
    resetShip();
  };

  world.update = (dt, input, audio) => {
    world.time += dt;
    world.events = [];
    const ship = world.ship;
    if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.8);
    if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 34);

    // Combo chain decay.
    if (world.comboTimer > 0) {
      world.comboTimer -= dt;
      if (world.comboTimer <= 0) world.combo = 0;
    }

    // Wave direction.
    if (world.waveState === 'intermission') {
      world.waveTimer -= dt;
      if (world.waveTimer <= 0) {
        world.wave += 1;
        world.spawnQueue = planWave(world.wave);
        world.spawnTimer = 0;
        world.waveState = 'active';
        world.events.push({ type: 'waveStart', wave: world.wave });
      }
    } else if (world.waveState === 'active') {
      if (world.spawnQueue.length > 0) {
        world.spawnTimer -= dt;
        if (world.spawnTimer <= 0) {
          spawnFoe(world.spawnQueue.shift());
          world.spawnTimer = WAVES.spawnStaggerSeconds;
        }
      } else if (world.foes.length === 0) {
        world.waveState = 'intermission';
        world.waveTimer = WAVES.intermissionSeconds;
        world.score += 100 * world.wave;
        floater(VIEW.width / 2, VIEW.height * 0.4, `WAVE ${world.wave} CLEAR  +${100 * world.wave}`, '#5effc3');
      }
    }

    // Ship movement: thrust toward the held direction, damped like a real drift.
    if (ship && ship.alive) {
      const axis = input.axis();
      ship.vx += axis.x * SHIP.accel * dt;
      ship.vy += axis.y * SHIP.accel * dt;
      const damp = Math.exp(-SHIP.damping * dt);
      ship.vx *= damp;
      ship.vy *= damp;
      const speed = Math.hypot(ship.vx, ship.vy);
      if (speed > SHIP.maxSpeed) {
        ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
        ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
      }
      ship.x += ship.vx * dt;
      ship.y += ship.vy * dt;
      ship.x = Math.max(SHIP.radius, Math.min(VIEW.width - SHIP.radius, ship.x));
      ship.y = Math.max(VIEW.hudHeight + SHIP.radius, Math.min(VIEW.height - SHIP.radius, ship.y));
      ship.thrust = Math.min(1, speed / SHIP.maxSpeed);
      ship.aim = Math.atan2(input.mouse.y - ship.y, input.mouse.x - ship.x);
      if (ship.shield > 0) ship.shield -= dt;

      ship.fireTimer -= dt;
      if ((input.mouse.down || input.isDown('Space')) && ship.fireTimer <= 0) {
        ship.fireTimer = SHIP.fireCooldown;
        world.shots.push({
          x: ship.x + Math.cos(ship.aim) * (SHIP.radius + 4),
          y: ship.y + Math.sin(ship.aim) * (SHIP.radius + 4),
          vx: Math.cos(ship.aim) * SHIP.bulletSpeed,
          vy: Math.sin(ship.aim) * SHIP.bulletSpeed,
          life: SHIP.bulletLife,
        });
        world.events.push({ type: 'shoot' });
      }
    }

    // Shots.
    for (const shot of world.shots) {
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      shot.life -= dt;
    }
    world.shots = world.shots.filter((s) => s.life > 0 && s.x > -20 && s.x < VIEW.width + 20 && s.y > VIEW.hudHeight - 20 && s.y < VIEW.height + 20);

    // Foes drift, steer gently toward the ship, and spin.
    for (const foe of world.foes) {
      foe.wobble += dt * 2;
      if (ship && ship.alive) {
        const want = Math.atan2(ship.y - foe.y, ship.x - foe.x);
        const cur = Math.atan2(foe.vy, foe.vx);
        let diff = want - cur;
        while (diff > Math.PI) diff -= TAU;
        while (diff < -Math.PI) diff += TAU;
        const speedNow = Math.hypot(foe.vx, foe.vy);
        const steer = (foe.kind === 'darter' ? 1.5 : 0.55) * dt;
        const next = cur + Math.max(-steer, Math.min(steer, diff));
        foe.vx = Math.cos(next) * speedNow;
        foe.vy = Math.sin(next) * speedNow;
      }
      foe.x += foe.vx * dt + Math.cos(foe.wobble) * 6 * dt;
      foe.y += foe.vy * dt + Math.sin(foe.wobble * 1.3) * 6 * dt;
      foe.rotation += foe.spin * dt;
      foe.x = Math.max(foe.radius, Math.min(VIEW.width - foe.radius, foe.x));
      foe.y = Math.max(VIEW.hudHeight + foe.radius, Math.min(VIEW.height - foe.radius, foe.y));
    }

    // Shot vs foe.
    for (const foe of [...world.foes]) {
      for (const shot of [...world.shots]) {
        const d = Math.hypot(shot.x - foe.x, shot.y - foe.y);
        if (d < foe.radius + 4) {
          world.shots.splice(world.shots.indexOf(shot), 1);
          foe.hp -= 1;
          burst(shot.x, shot.y, '#ffe95e', 4, 140);
          if (foe.hp <= 0) {
            world.foes.splice(world.foes.indexOf(foe), 1);
            killFoe(foe);
          }
          break;
        }
      }
    }

    // Foe vs ship: a graze pays, a touch costs a hull plate.
    if (ship && ship.alive) {
      for (const foe of [...world.foes]) {
        const d = Math.hypot(ship.x - foe.x, ship.y - foe.y);
        if (d < foe.radius + SHIP.radius - 2) {
          if (ship.shield <= 0) {
            world.foes.splice(world.foes.indexOf(foe), 1);
            hitShip();
            break;
          }
        } else if (!foe.grazed && d < foe.radius + COMBO.grazeRange) {
          foe.grazed = true;
          world.score += COMBO.grazePoints;
          floater(ship.x, ship.y - 26, `GRAZE +${COMBO.grazePoints}`, '#8fb7ff');
          world.events.push({ type: 'graze' });
        }
      }
    }

    // Sparks and floaters.
    for (const s of world.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.exp(-2.4 * dt);
      s.vy *= Math.exp(-2.4 * dt);
      s.life -= dt;
    }
    world.sparks = world.sparks.filter((s) => s.life > 0);
    for (const f of world.floaters) {
      f.y -= 34 * dt;
      f.life -= dt;
    }
    world.floaters = world.floaters.filter((f) => f.life > 0);

    if (audio) {
      for (const e of world.events) {
        if (e.type === 'shoot') audio.shoot();
        else if (e.type === 'foeDown') audio.foeDown(e.multiplier);
        else if (e.type === 'graze') audio.graze();
        else if (e.type === 'shipHit') audio.shipHit();
        else if (e.type === 'waveStart') audio.waveStart(e.wave);
        else if (e.type === 'gameOver') audio.gameOver();
      }
    }
    return world.events;
  };

  resetShip();
  return world;
}
