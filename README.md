# SHARDSTORM — Arena of the Hollow Star

![Competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/jakwifiid78-png/best-arcade-game-20261201-2000/rank.svg)
![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/jakwifiid78-png/best-arcade-game-20261201-2000/reward.svg)

An original arena arcade game built for the make.fun bounty
[Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000).

The hollow ones drift through the dark for the light of your shardship.
You are that light. Shatter them first: steer with one hand, aim with the
other, and keep the kill chain alive — every fourth chained kill raises
the score multiplier, and skimming a foe without touching it pays a graze
bonus to pilots who fly close. Three hull plates stand between you and
the dark, and every wave arrives faster, meaner and in greater numbers.

The game is plain static files under `game/` — open `game/index.html` in a
desktop browser and it plays fully offline, no build step, no network, no
libraries. Every sprite is drawn by its own canvas code and every sound is
synthesized live with WebAudio.

## Flying

- **WASD / Arrow keys** — thrust (the ship drifts, so fly the slide)
- **Mouse** — aim · **Click / Space** — fire
- **P** — pause · **M** — mute · **Enter** — launch · **R** — fly again

The three hollow kinds reward different flying: pink **Splinters** (50)
are slow and hunt in packs, violet **Darters** (90) steer hard and arrive
fast, and orange **Bulwarks** (150) take five hits, show a damage bar, and
split into three Splinters when they break — killing one inside a chain
is how big scores happen.

## Layout

- `main.ts` — the hand-in program: stages `game/` and `screenshots/` and
  writes `dossier.json` with the kit's vendored library
- `game/index.html` — the page · `game/src/` — the game, one job per file:
  `config` (tuning), `random` (seeded dice), `input` (keyboard + mouse),
  `audio` (synthesized sound), `world` (ship, foes, waves, scoring),
  `render` (canvas drawing + HUD + screens), `main` (screens + loop)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — three real renders of the game (title, wave 3, game over)
- `serve.ts` — a tiny static server for local play: `node serve.ts`

## License

MIT — see `LICENSE`.
