# 🌙 Lullock — puzzle pengantar tidur

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/onichan179/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/onichan179/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An original bedtime puzzle web app for the make.fun bounty
**"Lullock: the bedtime puzzle that dims you to sleep"** ($2, ends Sun Nov 30 2026 22:00 WIB).

**Play it:** open `game/index.html` directly in desktop Chrome,
or run `node serve.ts` and open http://localhost:8080/ — no install, no build,
no network. Static files only, all sound synthesized in the browser with WebAudio.

## What you do

One slow session, one wheel, eight moon segments:

- **Turn each segment home** — click a segment, then drag it slowly around
  the centre moon, or use ← → (keys 1–8 pick a segment, mouse wheel also turns it).
  The wheel never spins fast: drag speed is capped, so nothing rushes.
- **It locks with a soft chime** when it reaches its faint guide mark.
  Every lock dims the scene a little more and quiets the pad a little more.
- **When all eight are home**, the wheel settles and the session closes on a
  short breathing cue: 3 slow breaths, 4 seconds in, 6 seconds out,
  following a growing and shrinking circle. Click to finish early if you like.

No score, no timer, no fail state — the whole point is winding down.

## Controls

| Input | Action |
|---|---|
| Click a segment, drag in a circle | Turn it slowly |
| ← → | Turn the selected segment 2° at a time |
| 1–8 | Pick a segment |
| Mouse wheel | Turn the selected segment slowly |
| M | Mute / unmute |
| R | Shuffle a new puzzle |
| Space / B (during breathing) | Finish the breathing cue early |
| Click (title / end screens) | Begin / play again |

## Tech

- `game/index.html` + `game/src/` — the whole game, split by job:
  `config.js` (tuning + palette), `world.js` (puzzle state + breathing),
  `render.js` (canvas drawing), `input.js` (pointer + keys),
  `audio.js` (WebAudio pad, chimes, breath swells — no audio files),
  `shots.js` (the four screenshot scenes), `random.js` (seeded shuffle),
  `main.js` (loop + `?shot=` scenes).
- `main.ts` — the make.fun hand-in program (kit starter + Lullock header):
  copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
  with the vendored `vendor/makefun-game.ts` (kit original, unchanged).
- `screenshots/` — 4 real renders of the running game
  (title, mid-session dimmed, breathing cue, good night).
- Works fully offline: **zero network requests** at runtime (verified in testing).

## Test report (2026-11-30, this machine)

- `node --check` on all 8 game sources: **OK**.
- Served via `node serve.ts`, loaded in headless Chromium with Playwright:
  **0 console errors, 0 failed requests, 0 external requests**.
- Real play verified with keyboard only: title → click to begin → all 8
  segments turned home with ← → → breathing phase reached, 8/8 locked.
- Screenshot scenes verified: `?shot=start` title 0 locked, `?shot=play`
  4 locked, `?shot=breath` 8 locked + breath 1 of 3, `?shot=end` good-night screen.
- Screenshots inspected visually (1280×720 PNG, each under 256 KiB).

---

<sub>Entered on [make.fun](https://make.fun/?ref=5kjt1fsb&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
