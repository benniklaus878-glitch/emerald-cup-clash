// Staged scenes for screenshots: ?shot=title | play | goal | fulltime
// Each scene is a real render of the game's own code with the players,
// ball, score and clock placed exactly where a match could put them —
// nothing is drawn that the game itself cannot draw.

import { CONFIG } from './config.js';

const W = CONFIG.pitchWidth;
const TOP = CONFIG.wallTop;
const midY = TOP + (CONFIG.pitchHeight - TOP) / 2;

function place(match, team, index, x, y) {
  const p = match.players.find((m) => m.team === team && m.index === index);
  if (p) { p.x = x; p.y = y; }
  return p;
}

export function stageScene(match, name) {
  if (name === 'title') {
    match.state = 'title';
    match.elapsed = 0;
    return;
  }
  if (name === 'play' || name === 'goal') {
    match.state = name === 'goal' ? 'goal' : 'play';
    match.stateTimer = 2;
    match.score.home = 2; match.score.away = 1;
    match.elapsed = CONFIG.matchSeconds * (63.4 / 90); // clock reads 63:24
    match.lastScorer = 'home';
    // Emerald attack, left to right.
    place(match, 'home', 0, 30, midY + 30);
    place(match, 'home', 1, 300, 210);
    place(match, 'home', 2, 285, 470);
    place(match, 'home', 3, 520, 330);
    place(match, 'home', 4, 742, 356);
    place(match, 'home', 5, 640, 470);
    place(match, 'away', 0, W - 30, midY - 24);
    place(match, 'away', 1, 700, 250);
    place(match, 'away', 2, 690, 450);
    place(match, 'away', 3, 520, 430);
    place(match, 'away', 4, 380, 300);
    place(match, 'away', 5, 350, 480);
    match.activeHome = 4;
    if (name === 'goal') {
      match.ball.x = W - 16; match.ball.y = midY + 8;
      for (let i = 0; i < 46; i++) {
        match.particles.push({
          x: W - 30 + Math.sin(i * 2.7) * 46, y: midY + Math.cos(i * 1.9) * 60,
          vx: 0, vy: 0, life: 1,
          colour: ['#ffd23f', '#ffffff', '#0e9f6e', '#4fc3f7'][i % 4], size: 3 + (i % 3),
        });
      }
    } else {
      match.ball.x = 766; match.ball.y = 362;
    }
    return;
  }
  if (name === 'fulltime') {
    match.state = 'fulltime';
    match.score.home = 3; match.score.away = 2;
    match.elapsed = CONFIG.matchSeconds;
    place(match, 'home', 4, W / 2 - 20, midY - 10);
    place(match, 'home', 3, W / 2 + 42, midY + 26);
    match.ball.x = W / 2; match.ball.y = midY;
    return;
  }
  match.state = 'title';
}
