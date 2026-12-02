// SHARDSTORM tuning: every number that shapes how a run feels lives here,
// so the rest of the game can stay about behaviour, not constants.

export const VIEW = { width: 960, height: 640, hudHeight: 54 };

export const SHIP = {
  radius: 13,
  accel: 1500,
  maxSpeed: 335,
  damping: 4.2,
  fireCooldown: 0.135,
  bulletSpeed: 640,
  bulletLife: 0.85,
  startHull: 3,
  respawnShieldSeconds: 2.2,
};

export const COMBO = {
  windowSeconds: 2.4,   // chain another kill inside this window or the chain dies
  maxMultiplier: 8,
  grazePoints: 15,      // an enemy passing within grazeRange pays for the risk
  grazeRange: 30,
};

export const WAVES = {
  intermissionSeconds: 2.6,
  baseSplinters: 5,
  splintersPerWave: 2,
  bulwarkEvery: 3,      // every Nth wave adds bulwarks
  darterFromWave: 3,
  dartersPerWave: 1,
  spawnStaggerSeconds: 0.45,
};

export const FOES = {
  splinter: { radius: 17, speed: 62, hp: 1, points: 50, spin: 1.4 },
  bulwark: { radius: 30, speed: 34, hp: 5, points: 150, spin: 0.5, children: 3 },
  darter: { radius: 11, speed: 148, hp: 1, points: 90, spin: 3.2 },
};

export const COLORS = {
  ink: '#070818',
  ship: '#40e0ff',
  shipNose: '#e8fbff',
  bullet: '#ffe95e',
  splinter: '#ff5d7a',
  bulwark: '#ff9f43',
  darter: '#c86bff',
  starDim: '#2c3a66',
  starBright: '#8fb7ff',
  text: '#eaf6ff',
  textDim: '#8fa8d8',
  danger: '#ff3b5c',
  shield: '#5effc3',
};
