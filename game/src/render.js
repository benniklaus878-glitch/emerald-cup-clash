// Rendering: striped pitch, markings, goals with nets, kit-coloured players,
// the ball, a broadcast-style scoreboard band, and the title / countdown /
// goal / full-time overlays.

import { CONFIG, TEAMS } from './config.js';
import { displayClock } from './world.js';

const W = CONFIG.pitchWidth;
const H = CONFIG.pitchHeight;
const TOP = CONFIG.wallTop;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPitch(ctx, match) {
  const playH = H - TOP;
  // Mowing stripes
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#2f9e44' : '#37b24d';
    ctx.fillRect((W / stripes) * i, TOP, W / stripes + 1, playH);
  }
  // Vignette for depth
  const g = ctx.createRadialGradient(W / 2, TOP + playH / 2, 220, W / 2, TOP + playH / 2, 720);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, TOP, W, playH);

  const midY = TOP + playH / 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, TOP + 14, W - 28, playH - 28);
  // Halfway line + centre circle + spot
  ctx.beginPath(); ctx.moveTo(W / 2, TOP + 14); ctx.lineTo(W / 2, H - 14); ctx.stroke();
  ctx.beginPath(); ctx.arc(W / 2, midY, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(W / 2, midY, 4, 0, Math.PI * 2); ctx.fill();
  // Boxes
  for (const dir of [1, -1]) {
    const x0 = dir === 1 ? 14 : W - 14;
    ctx.strokeRect(dir === 1 ? x0 : x0 - 118, midY - 118, 118, 236);
    ctx.strokeRect(dir === 1 ? x0 : x0 - 46, midY - 58, 46, 116);
    ctx.beginPath(); ctx.arc(dir === 1 ? x0 + 82 : x0 - 82, midY, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // Corner arcs
  for (const [cx, cy, a0] of [[14, TOP + 14, 0], [W - 14, TOP + 14, Math.PI / 2], [W - 14, H - 14, Math.PI], [14, H - 14, -Math.PI / 2]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 14, a0, a0 + Math.PI / 2); ctx.stroke();
  }
  drawGoal(ctx, 14, midY, 1);
  drawGoal(ctx, W - 14, midY, -1);
}

function drawGoal(ctx, x, midY, dir) {
  const gw = CONFIG.goalWidth, gd = CONFIG.goalDepth;
  const gx = dir === 1 ? x - gd : x;
  // Net
  ctx.fillStyle = 'rgba(240,248,255,0.85)';
  ctx.fillRect(dir === 1 ? x - gd : x, midY - gw / 2, gd, gw);
  ctx.strokeStyle = 'rgba(120,140,160,0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(dir === 1 ? x - gd : x, midY - gw / 2 + (gw / 4) * i);
    ctx.lineTo(dir === 1 ? x : x + gd, midY - gw / 2 + (gw / 4) * i);
    ctx.stroke();
  }
  // Posts
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, midY - gw / 2, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, midY + gw / 2, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, midY - gw / 2); ctx.lineTo(x, midY + gw / 2); ctx.stroke();
  void gx;
}

function drawScoreboard(ctx, match) {
  ctx.fillStyle = '#0b1f2a';
  ctx.fillRect(0, 0, W, TOP);
  ctx.fillStyle = '#12303f';
  ctx.fillRect(0, TOP - 4, W, 4);

  // Score cluster, left: [EME chip] 2 — 1 [CRI chip]
  ctx.fillStyle = TEAMS.home.kit; roundRect(ctx, 28, 12, 44, 40, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(TEAMS.home.short, 50, 33);
  ctx.font = 'bold 30px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(String(match.score.home), 86, 33);
  ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('—', 122, 33);
  ctx.textAlign = 'right'; ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(match.score.away), 158, 33);
  ctx.fillStyle = TEAMS.away.kit; roundRect(ctx, 172, 12, 44, 40, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(TEAMS.away.short, 194, 33);

  // Title centre
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('EMERALD CUP CLASH', W / 2, 26);
  ctx.fillStyle = '#9fc5d8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(match.state === 'fulltime' ? 'FULL TIME' : match.state === 'title' ? '6-A-SIDE • FIRST TO THE FINAL WHISTLE' : '6-A-SIDE • LIVE', W / 2, 47);

  // Clock right
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, W - 128, 12, 100, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#0b1f2a';
  ctx.font = 'bold 24px ui-monospace, monospace';
  ctx.fillText(displayClock(match), W - 78, 33);
}

function drawPlayer(ctx, match, p) {
  const t = TEAMS[p.team];
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 11, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Active highlight
  if (p.team === 'home' && p.index === match.activeHome && (match.state === 'play' || match.state === 'countdown')) {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, CONFIG.playerRadius + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y - CONFIG.playerRadius - 16);
    ctx.lineTo(p.x + 6, p.y - CONFIG.playerRadius - 16);
    ctx.lineTo(p.x, p.y - CONFIG.playerRadius - 9);
    ctx.closePath(); ctx.fill();
  }
  // Body
  const g = ctx.createLinearGradient(p.x, p.y - 13, p.x, p.y + 13);
  g.addColorStop(0, t.kit); g.addColorStop(1, t.kitDark);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, CONFIG.playerRadius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = t.trim; ctx.lineWidth = 2.5; ctx.stroke();
  // Head
  ctx.fillStyle = t.skin;
  ctx.beginPath(); ctx.arc(p.x, p.y - 2, 5.5, 0, Math.PI * 2); ctx.fill();
  // Number
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.index + 1), p.x, p.y + 6.5);
  // Role tag for keepers
  if (p.role === 'GK') {
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(p.x + 9, p.y - 9, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(p.x + 9, p.y - 9, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBall(ctx, match) {
  const b = match.ball;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 7, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(b.x, b.y, CONFIG.ballRadius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(b.x, b.y, 2.6, 0, Math.PI * 2); ctx.fill();
  for (const a of [0.4, 2.0, 3.6, 5.2]) {
    ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 5.6, b.y + Math.sin(a) * 5.6, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}

function banner(ctx, title, sub, colour = '#ffd23f') {
  ctx.fillStyle = 'rgba(4,20,28,0.72)';
  ctx.fillRect(0, TOP, W, H - TOP);
  ctx.fillStyle = colour;
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, (TOP + H) / 2 - 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = '19px system-ui, sans-serif';
  const lines = sub.split('\n');
  lines.forEach((line, i) => ctx.fillText(line, W / 2, (TOP + H) / 2 + 22 + i * 26));
}

export function drawMatch(ctx, match) {
  ctx.save();
  if (match.shake > 0) {
    const s = match.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawPitch(ctx, match);
  // Aim guide from the active player to the mouse
  // (drawn under players)
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, match, p);
  drawBall(ctx, match);
  for (const pt of match.particles) {
    ctx.globalAlpha = Math.max(pt.life, 0);
    ctx.fillStyle = pt.colour;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawScoreboard(ctx, match);

  if (match.state === 'title') {
    banner(ctx, 'EMERALD CUP CLASH',
      'WASD / arrows to run • Space or click to shoot • X to pass • Q to switch\nPress ENTER to kick off — two minutes, ninety on the clock, winner takes the cup.');
  } else if (match.state === 'countdown') {
    const n = Math.max(1, Math.ceil(match.stateTimer));
    ctx.fillStyle = 'rgba(4,20,28,0.45)';
    ctx.fillRect(0, TOP, W, H - TOP);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(match.stateTimer > 2 ? 'READY' : String(n), W / 2, (TOP + H) / 2);
  } else if (match.state === 'goal') {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GOAL!', W / 2, (TOP + H) / 2 - 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(match.lastScorer === 'home' ? 'Emerald scores!' : 'Crimson scores!', W / 2, (TOP + H) / 2 + 34);
  } else if (match.state === 'fulltime') {
    const { home, away } = match.score;
    const verdict = home > away ? 'EMERALD WIN THE CUP!' : away > home ? 'CRIMSON TAKE THE CUP' : 'HONOURS EVEN — A DRAW';
    banner(ctx, 'FULL TIME',
      `${verdict}\nFinal score  Emerald ${home} — ${away} Crimson\nPress ENTER twice to play a rematch.`);
  }
}
