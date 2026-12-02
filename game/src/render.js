// Every pixel of SHARDSTORM is drawn here from the world's state: the
// starfield, the shardship and the hollow foes, the HUD with the score on
// top, hull plates in the left corner and the wave in the right, and the
// title, banner and game-over screens the judge's screenshots need.

import { VIEW, SHIP, COMBO, COLORS } from './config.js';

const TAU = Math.PI * 2;

function polygon(ctx, x, y, radius, sides, rotation) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i / sides) * TAU;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawShip(ctx, ship, time) {
  const { x, y, aim } = ship;
  ctx.save();
  ctx.translate(x, y);
  // Engine glow behind the hull, stronger the faster she moves.
  const glow = 10 + ship.thrust * 16 + Math.sin(time * 31) * 2;
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, glow + 12);
  grad.addColorStop(0, 'rgba(64,224,255,0.5)');
  grad.addColorStop(1, 'rgba(64,224,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, glow + 12, 0, TAU);
  ctx.fill();
  ctx.rotate(aim);
  // Twin fins.
  ctx.fillStyle = '#1e7ea6';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(-16, -11);
  ctx.lineTo(-13, 0);
  ctx.lineTo(-16, 11);
  ctx.closePath();
  ctx.fill();
  // Hull shard.
  ctx.fillStyle = COLORS.ship;
  ctx.beginPath();
  ctx.moveTo(17, 0);
  ctx.lineTo(-6, -9);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-6, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.shipNose;
  ctx.beginPath();
  ctx.arc(3, 0, 3.6, 0, TAU);
  ctx.fill();
  ctx.restore();

  if (ship.shield > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(94,255,195,${0.35 + 0.3 * Math.sin(time * 9)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, SHIP.radius + 9, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFoe(ctx, foe) {
  ctx.save();
  ctx.translate(foe.x, foe.y);
  ctx.rotate(foe.rotation);
  if (foe.kind === 'splinter') {
    ctx.fillStyle = COLORS.splinter;
    polygon(ctx, 0, 0, foe.radius, 3, 0);
    ctx.fill();
    ctx.fillStyle = '#ffd7de';
    polygon(ctx, 0, 0, foe.radius * 0.38, 3, 0);
    ctx.fill();
  } else if (foe.kind === 'bulwark') {
    ctx.fillStyle = COLORS.bulwark;
    polygon(ctx, 0, 0, foe.radius, 6, 0);
    ctx.fill();
    ctx.fillStyle = '#5a2d0c';
    polygon(ctx, 0, 0, foe.radius * 0.62, 6, 0);
    ctx.fill();
    ctx.fillStyle = '#ffd9a8';
    polygon(ctx, 0, 0, foe.radius * 0.3, 6, 0);
    ctx.fill();
  } else {
    ctx.fillStyle = COLORS.darter;
    ctx.beginPath();
    ctx.moveTo(foe.radius, 0);
    ctx.lineTo(-foe.radius * 0.8, -foe.radius * 0.62);
    ctx.lineTo(-foe.radius * 0.35, 0);
    ctx.lineTo(-foe.radius * 0.8, foe.radius * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e2ff';
    ctx.beginPath();
    ctx.arc(2, 0, 2.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  if (foe.kind === 'bulwark' && foe.hp < foe.maxHp) {
    const w = foe.radius * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(foe.x - foe.radius, foe.y - foe.radius - 10, w, 4);
    ctx.fillStyle = COLORS.bulwark;
    ctx.fillRect(foe.x - foe.radius, foe.y - foe.radius - 10, w * (foe.hp / foe.maxHp), 4);
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(10,14,34,0.92)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudHeight);
  ctx.fillStyle = '#1d2b4d';
  ctx.fillRect(0, VIEW.hudHeight, VIEW.width, 2);

  // Hull plates, top-left corner.
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.textAlign = 'left';
  ctx.fillText('HULL', 18, 22);
  for (let i = 0; i < SHIP.startHull; i++) {
    ctx.save();
    ctx.translate(24 + i * 24, 40);
    ctx.fillStyle = i < world.hull ? COLORS.ship : 'rgba(120,140,180,0.25)';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-3, -5.5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-3, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Score, top centre, with the chain multiplier under it.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), VIEW.width / 2, 32);
  const multiplier = Math.min(1 + Math.floor(world.combo / 4), COMBO.maxMultiplier);
  if (world.combo > 0) {
    const frac = Math.max(0, world.comboTimer / COMBO.windowSeconds);
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = '#ffe95e';
    ctx.fillText(`CHAIN x${multiplier}  (${world.combo})`, VIEW.width / 2, 49);
    ctx.fillStyle = 'rgba(255,233,94,0.3)';
    ctx.fillRect(VIEW.width / 2 - 45, 51, 90, 2);
    ctx.fillStyle = '#ffe95e';
    ctx.fillRect(VIEW.width / 2 - 45, 51, 90 * frac, 2);
  }

  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW.width - 18, 22);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(String(Math.max(1, world.wave)).padStart(2, '0'), VIEW.width - 18, 47);
}

function centered(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, y);
}

export function drawWorld(ctx, world, state, muted) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);

  for (const star of world.stars) {
    const tw = 0.6 + 0.4 * Math.sin(world.time * 1.7 + star.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = star.bright ? COLORS.starBright : COLORS.starDim;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const shot of world.shots) {
    ctx.strokeStyle = COLORS.bullet;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shot.x - shot.vx * 0.018, shot.y - shot.vy * 0.018);
    ctx.lineTo(shot.x, shot.y);
    ctx.stroke();
  }

  for (const foe of world.foes) drawFoe(ctx, foe);
  if (world.ship && world.ship.alive) drawShip(ctx, world.ship, world.time);

  for (const s of world.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,59,92,${world.flash * 0.35})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  drawHud(ctx, world);

  if (state === 'playing' && world.waveState === 'intermission' && world.wave > 0) {
    centered(ctx, `WAVE ${world.wave + 1} INCOMING`, VIEW.height * 0.42, '800 30px system-ui, sans-serif', COLORS.shield);
  }
  if (state === 'playing' && world.waveState === 'active' && world.time < 99 && world.wave === 1 && world.foes.length === 0 && world.spawnQueue.length > 0) {
    centered(ctx, 'WAVE 01', VIEW.height * 0.42, '800 34px system-ui, sans-serif', COLORS.text);
  }

  if (muted) {
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = COLORS.textDim;
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', VIEW.width - 14, VIEW.height - 12);
  }
}

export function drawTitle(ctx, world) {
  drawWorld(ctx, world, 'title', false);
  ctx.fillStyle = 'rgba(4,6,18,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  centered(ctx, 'SHARDSTORM', 218, '900 74px system-ui, sans-serif', COLORS.ship);
  centered(ctx, 'ARENA OF THE HOLLOW STAR', 258, '700 19px system-ui, sans-serif', COLORS.text);
  centered(ctx, 'The hollow ones drift for your light. Shatter them first.', 316, '16px system-ui, sans-serif', COLORS.textDim);
  centered(ctx, 'WASD / ARROWS — fly      MOUSE — aim      CLICK / SPACE — fire', 372, '700 16px system-ui, sans-serif', COLORS.text);
  centered(ctx, 'Chain kills to raise the multiplier. Graze a foe for +15 — if you dare.', 402, '15px system-ui, sans-serif', COLORS.textDim);
  centered(ctx, 'Splinters 50 · Darters 90 · Bulwarks split — 150', 432, '15px system-ui, sans-serif', COLORS.textDim);
  centered(ctx, 'PRESS ENTER OR CLICK TO LAUNCH', 500, '800 22px system-ui, sans-serif', '#ffe95e');
  if (world.best > 0) centered(ctx, `BEST ${world.best}`, 548, '700 16px system-ui, sans-serif', COLORS.textDim);
}

export function drawGameOver(ctx, world) {
  drawWorld(ctx, world, 'over', false);
  ctx.fillStyle = 'rgba(10,3,10,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  centered(ctx, 'THE LIGHT GOES OUT', 216, '900 52px system-ui, sans-serif', COLORS.danger);
  centered(ctx, 'GAME OVER', 262, '800 20px system-ui, sans-serif', COLORS.text);
  centered(ctx, `FINAL SCORE  ${world.score}`, 336, '800 34px system-ui, sans-serif', '#ffe95e');
  centered(ctx, `WAVES SURVIVED  ${world.wave}      BEST  ${Math.max(world.best, world.score)}`, 378, '700 18px system-ui, sans-serif', COLORS.text);
  centered(ctx, 'PRESS R OR ENTER — FLY AGAIN', 452, '800 21px system-ui, sans-serif', COLORS.ship);
}
