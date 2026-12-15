# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lebahclipper/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lebahclipper/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two pictures, almost twins — one of them is hiding changes. **Twin Lanterns** is an original spot-the-difference game built for the make.fun bounty "Make the best spot the difference game". Every scene is painted procedurally on canvas (no image files, no network), and each difference is a single branch in the painting code: the right-hand "twin" panel is painted with the difference set applied.

## The hunt

Three hand-painted scenes of rising difficulty, 27 differences in all:

1. **Lantern Harbor** — dusk over the water, 7 differences, 2:30 on the clock.
2. **The Clockwork Garden** — sunshine, topiary and a clock tower that keeps odd time, 9 differences, 3:00.
3. **Night Market** — steam, preserve jars and a cat that moved house, 11 differences, 3:30.

Differences are fair but sneaky: a moon turning crescent, a lantern glowing teal, a clock telling a different time, a missing watering can, a bicycle changing colour…

## How to play

- **Mouse:** click a difference on either picture. Found differences get a golden ring with a check badge on **both** panels, and the big counter up top always shows how many remain.
- **Keyboard:** arrow keys / WASD move the crosshair, Tab switches picture, Enter or Space marks.
- **G** hint (rings one hiding place, −150 points) · **P** pause · **H** help · **M** mute · **R** restart.
- Wrong clicks cost 5 seconds and break your streak. Fast consecutive finds build a streak bonus (+25 per link), finishing early earns a time bonus, and the end screen grades your eyes from D to "S — Lantern Master".
- Sounds are synthesized with WebAudio — a pentatonic chime that climbs with your streak, a wooden knock for a wrong click.
- Add `?seed=N` to the URL for a deterministic variant of the scenery (stars, flowers, reflections); the same seed always paints the same twins.

## Run it

Static files, no build step, works offline in desktop Chrome:

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Hand-in program (copies `game/` + `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — hand-in program (Node 22, standard library only)
- `serve.ts` — tiny local static server for play-testing
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `game/index.html` — page shell
- `game/src/scenes.js` — the three scene painters and their difference sets
- `game/src/paint.js` — procedural painting primitives (lanterns, houses, cats…)
- `game/src/state.js` — rules: timer, scoring, streaks, hints, grades
- `game/src/render.js` — HUD, twin panels, markers, overlay screens
- `game/src/main.js` — boot, input routing, frame loop, screenshot staging
- `game/src/audio.js` — WebAudio synth
- `game/src/random.js` — seeded deterministic RNG
- `screenshots/` — real renders of the game (`shots.json` lists the staged URLs)
- `LICENSE` — MIT
