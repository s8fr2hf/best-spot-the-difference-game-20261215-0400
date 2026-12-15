# Twin Lanterns — A Spot-the-Difference Voyage

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/s8fr2hf/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/s8fr2hf/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Every picture in this voyage was painted twice — but the twin is never quite
the same. Six hand-painted storybook plates (a harbor at dawn, a lantern
market, a forest shrine, a bakery street, a hilltop observatory and a coral
garden) hide 7 to 12 differences each: colours swapped, objects vanished or
appeared, signs mirrored, clocks lying, fish turning around. Find them all
before the lanterns burn down.

## How to play

- **Click either picture** to mark a difference. Found differences get a gold
  ring and a check on **both** plates, a sparkle burst, a chime that climbs
  with your combo, and a caption naming what changed.
- The big counter up top always shows **how many differences remain**, with
  progress pips under the timer bar.
- **Wrong marks** cost a heart (you have five), five seconds, 50 points and
  your combo. The plate shakes and a red cross shows where you guessed.
- **Hints (H)** — three per scene — make a lantern glow around a hiding
  difference, for 150 points.
- **Score** grows with a combo multiplier (up to ×4) for consecutive finds,
  plus a time bonus of 10 points per second left. Each plate earns up to
  three stars for speed, accuracy and frugal hinting; finishing one unlocks
  the next, and completing all six ends the voyage with a total score.
- **Hover** a plate for a magnifying glass. **Keyboard**: arrows/WASD move a
  crosshair, Enter/Space marks, Tab switches plate, H hint, P/Esc pause,
  R restart, N next scene, M mute, 1–6 pick a scene.
- All art is drawn in code on canvas and all sound is synthesized with
  WebAudio — no images, fonts, libraries or network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080/ in a desktop browser
```

Any static file server pointed at `game/` works just as well; there is no
build step. Deterministic screenshot states live at `?shot=cover`,
`?shot=market`, `?shot=title` and `?shot=win` (see `shots.json`).

## Layout

- `game/index.html`, `game/style.css` — page shell and storybook chrome
- `game/src/art.js` — canvas drawing primitives (skies, houses, boats,
  lanterns, people, animals, stalls, gates…)
- `game/src/scenes.js` — the six plates and their planted differences
- `game/src/render.js` — framed plates, found rings, hint pulse, particles,
  crosshair, magnifier
- `game/src/hud.js` — remaining counter, score/combo/hearts/clock, overlays
- `game/src/input.js` — mouse and keyboard intents
- `game/src/audio.js` — synthesized chimes, buzzes, fanfares and pad
- `game/src/rng.js` — seeded randomness so both twins decorate identically
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — game flow, timer, scoring, campaign
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server
- `screenshots/` — four real browser renders of the game

## License

MIT — see `LICENSE`.
