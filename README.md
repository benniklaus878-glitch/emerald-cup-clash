# Emerald Cup Clash

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/benniklaus878-glitch/emerald-cup-clash/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/benniklaus878-glitch/emerald-cup-clash/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

An original 6-a-side arcade soccer game for the make.fun "Make the best
soccer game" bounty, built as plain static files with no network requests.

## The game

You play **Emerald** (green, left to right) against **Crimson** (red),
run by a team AI. Two real minutes on the pitch are shown as a full
90-minute cup final on the broadcast scoreboard: first whistle to full
time, with a final score and a rematch.

On screen at all times: a striped pitch with full markings and two
netted goals, two six-player teams in distinct kits, a ball with
dribbling, passing, shooting, tackles and keeper saves, a scoreboard
(EME 0 — 0 CRI) and a match clock counting to 90:00.

## Controls

- **Move:** WASD or arrow keys (hold Shift to sprint)
- **Shoot:** Space, or click the mouse — the shot aims at the pointer
- **Pass:** X or K
- **Switch player:** Q or Tab (the game also auto-switches to the
  Emerald player nearest a loose ball; the active player wears a
  yellow ring and marker)
- **Start / rematch:** Enter

## How it plays

- Team AI: the nearest outfield player presses the ball, team-mates
  hold a formation that shifts with play, strikers dribble at goal and
  shoot inside range, and keepers re-read the ball several times a
  second with a small human error, so placed shots score and tame
  shots are saved.
- Goals trigger a confetti celebration and a screen shake, then a
  kick-off countdown for the team that conceded.
- The clock only runs during open play. At 90:00 the whistle blows:
  full-time screen with the final score and the cup verdict.

## Files

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output and writes `dossier.json` with the
  vendored library in `vendor/makefun-game.ts` (copied unchanged).
- `game/index.html` — the page; `game/src/` — ES modules:
  `config.js` (pitch, teams, formations), `input.js` (keyboard/mouse),
  `world.js` (players, ball physics, AI, goals, clock), `render.js`
  (canvas drawing, scoreboard, overlays), `shots.js` (staged
  screenshot scenes), `random.js` (seeded random), `main.js` (loop).
- `screenshots/` — four real renders of the game taken from its own
  `?shot=` scenes, cover first: open play at 63:24 with the score 2–1,
  a goal celebration, the title screen, and the full-time screen
  at 90:00.

## Run it locally

Open `game/index.html` in a desktop browser, or serve `game/` with any
static file server. No build step, no dependencies, no network.

## Licence

MIT — see `LICENSE`.
