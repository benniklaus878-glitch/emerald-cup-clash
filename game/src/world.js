// Match world: players, ball, physics, team AI, goals and the clock.
// The human plays Emerald (left to right). Crimson is run by the AI:
// the nearest Crimson chases the ball, the rest hold a shifting shape,
// and the keeper tracks the ball on his line.

import { CONFIG, FORMATION } from './config.js';
import { makeRandom } from './random.js';

const W = CONFIG.pitchWidth;
const H = CONFIG.pitchHeight;
const TOP = CONFIG.wallTop;

function makePlayer(team, spot, index) {
  const dir = team === 'home' ? 1 : -1;
  const x = team === 'home' ? spot.x * W : W - spot.x * W;
  return {
    team, role: spot.role, index,
    homeX: x, homeY: TOP + spot.y * (H - TOP),
    x, y: TOP + spot.y * (H - TOP),
    vx: 0, vy: 0, dirX: dir, dirY: 0,
    kickCooldown: 0, stun: 0,
  };
}

export function createMatch(seed = 20261208) {
  const players = [];
  for (const team of ['home', 'away']) {
    FORMATION.forEach((spot, i) => players.push(makePlayer(team, spot, i)));
  }
  const match = {
    players,
    ball: { x: W / 2, y: TOP + (H - TOP) / 2, vx: 0, vy: 0, owner: null, freeTimer: 0 },
    score: { home: 0, away: 0 },
    elapsed: 0,               // real seconds played
    state: 'title',           // title | countdown | play | goal | fulltime
    stateTimer: 0,
    lastScorer: null,
    activeHome: 4,            // index into home players the human controls
    rng: makeRandom(seed),
    particles: [],
    shake: 0,
    whistle: 0,
  };
  resetKickoff(match, 'home');
  return match;
}

export function resetKickoff(match, toTeam) {
  for (const p of match.players) {
    p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0; p.kickCooldown = 0; p.stun = 0;
    p.dirX = p.team === 'home' ? 1 : -1; p.dirY = 0;
  }
  match.ball.x = W / 2; match.ball.y = TOP + (H - TOP) / 2;
  match.ball.vx = 0; match.ball.vy = 0; match.ball.owner = null; match.ball.freeTimer = 0;
  match.activeHome = nearestHomeToBall(match);
}

function homePlayers(match) { return match.players.filter((p) => p.team === 'home'); }
function teamPlayers(match, team) { return match.players.filter((p) => p.team === team); }

function nearestHomeToBall(match) {
  let best = 4, bestD = Infinity;
  for (const p of homePlayers(match)) {
    if (p.role === 'GK') continue;
    const d = Math.hypot(p.x - match.ball.x, p.y - match.ball.y);
    if (d < bestD) { bestD = d; best = p.index; }
  }
  return best;
}

export function displayClock(match) {
  const frac = Math.min(match.elapsed / CONFIG.matchSeconds, 1);
  const totalSeconds = Math.floor(frac * CONFIG.displayMinutes * 60);
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const ss = String(totalSeconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function clampToPitch(p, r) {
  p.x = Math.max(r, Math.min(W - r, p.x));
  p.y = Math.max(TOP + r, Math.min(H - r, p.y));
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 3) { p.vx *= 0.6; p.vy *= 0.6; return; }
  p.vx = (dx / d) * speed; p.vy = (dy / d) * speed;
  p.dirX = dx / d; p.dirY = dy / d;
}

function kickBall(match, player, tx, ty, power) {
  const b = match.ball;
  const dx = tx - b.x, dy = ty - b.y;
  const d = Math.hypot(dx, dy) || 1;
  b.vx = (dx / d) * power; b.vy = (dy / d) * power;
  b.owner = null; b.freeTimer = 0.28;
  player.kickCooldown = 0.45;
  burst(match, b.x, b.y, '#ffffff', 5);
}

export function burst(match, x, y, colour, n) {
  for (let i = 0; i < n; i++) {
    const a = match.rng() * Math.PI * 2;
    const s = 40 + match.rng() * 130;
    match.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, colour, size: 2 + match.rng() * 3 });
  }
}

function goalCelebration(match, scorer) {
  match.score[scorer] += 1;
  match.lastScorer = scorer;
  match.state = 'goal';
  match.stateTimer = CONFIG.goalCelebrationSeconds;
  match.shake = 0.35;
  const gx = scorer === 'home' ? W - 6 : 6;
  const gy = TOP + (H - TOP) / 2;
  for (const c of ['#ffd23f', '#ffffff', '#0e9f6e', '#e0393e', '#4fc3f7']) burst(match, gx, gy, c, 16);
}

// ---- AI -----------------------------------------------------------------

function aiControl(match, p, dt) {
  const b = match.ball;
  const myGoalX = p.team === 'home' ? 0 : W;
  const targetGoalX = p.team === 'home' ? W : 0;
  const midY = TOP + (H - TOP) / 2;

  if (p.role === 'GK') {
    const gx = p.team === 'home' ? 26 : W - 26;
    // Keepers re-read the ball a few times a second, with a small error —
    // a well-placed shot beats them, a tame one does not.
    p.think = (p.think ?? 0) - dt;
    if (p.think <= 0) {
      p.guardY = Math.max(TOP + 66, Math.min(H - 66, b.y + (match.rng() - 0.5) * 30));
      p.think = 0.22;
    }
    moveToward(p, gx, p.guardY ?? b.y, CONFIG.keeperSpeed, dt);
    if (Math.hypot(b.x - p.x, b.y - p.y) < 26 && p.kickCooldown <= 0) {
      kickBall(match, p, W / 2 + (targetGoalX - W / 2) * 0.4, midY + (match.rng() - 0.5) * 220, CONFIG.kickPower * 0.9);
    }
    return;
  }

  const mates = teamPlayers(match, p.team);
  const nearest = mates.reduce((a, c) => (Math.hypot(c.x - b.x, c.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? c : a));
  const iHaveBall = Math.hypot(b.x - p.x, b.y - p.y) < CONFIG.tackleRange + 4 && b.freeTimer <= 0;

  if (iHaveBall) {
    // Dribble at goal with the ball at the feet; shoot inside range.
    const distGoal = Math.abs(targetGoalX - p.x);
    if (distGoal < 265 && p.kickCooldown <= 0) {
      kickBall(match, p, targetGoalX, midY + (match.rng() - 0.5) * (CONFIG.goalWidth - 44), CONFIG.kickPower * 1.08);
    } else {
      moveToward(p, targetGoalX, midY + (p.index % 2 ? 70 : -70), CONFIG.aiSpeed * 1.05, dt);
      const b2 = match.ball;
      b2.x = p.x + p.dirX * (CONFIG.playerRadius + CONFIG.ballRadius - 2);
      b2.y = p.y + p.dirY * (CONFIG.playerRadius + CONFIG.ballRadius - 2);
      b2.vx = p.vx * 0.9; b2.vy = p.vy * 0.9;
      // Occasionally knock it past the nearest marker and chase it.
      if (p.kickCooldown <= 0 && match.rng() < 0.012) {
        kickBall(match, p, p.x + p.dirX * 130, p.y + p.dirY * 60, CONFIG.passPower * 0.8);
      }
    }
    return;
  }

  if (p === nearest && b.owner !== p.team) {
    moveToward(p, b.x, b.y, CONFIG.aiSpeed * 1.04, dt);
    // Tackle: steal when close and the ball is loose or human-held.
    if (Math.hypot(b.x - p.x, b.y - p.y) < CONFIG.tackleRange && p.kickCooldown <= 0 && b.freeTimer <= 0) {
      kickBall(match, p, targetGoalX, midY + (match.rng() - 0.5) * 120, CONFIG.passPower * 0.7);
    }
    return;
  }

  // Hold shape, shifted a little toward the ball.
  const shift = (b.x - W / 2) * 0.16 * (p.team === 'home' ? 1 : -1);
  moveToward(p, p.homeX + shift, p.homeY + (b.y - midY) * 0.12, CONFIG.aiSpeed * 0.72, dt);
}

// ---- Human ----------------------------------------------------------------

function humanControl(match, input, actions, dt) {
  const mates = homePlayers(match);
  if (actions.switchPlayer) {
    const order = mates.filter((p) => p.role !== 'GK').map((p) => p.index)
      .sort((a, b2) => a - b2);
    const cur = order.indexOf(match.activeHome);
    match.activeHome = order[(cur + 1) % order.length];
  }
  const p = mates.find((m) => m.index === match.activeHome) ?? mates[4];
  const mv = input.moveVector();
  const speed = CONFIG.playerSpeed * (input.keys.has('shift') ? 1.22 : 1);
  if (mv.active) { p.vx = mv.x * speed; p.vy = mv.y * speed; p.dirX = mv.x; p.dirY = mv.y; }
  else { p.vx *= 0.5; p.vy *= 0.5; }

  const b = match.ball;
  const close = Math.hypot(b.x - p.x, b.y - p.y) < CONFIG.tackleRange + 6;
  if (close && b.freeTimer <= 0 && p.kickCooldown <= 0) {
    if (actions.shoot) {
      const useMouse = actions.mouseClicked || input.mouse.down;
      const tx = useMouse ? input.mouse.x : W;
      const ty = useMouse ? input.mouse.y : b.y + p.dirY * 40;
      kickBall(match, p, tx, ty, CONFIG.kickPower);
    } else if (actions.pass) {
      const others = mates.filter((m) => m !== p);
      const mate = others.reduce((a, c) => {
        const scoreA = Math.abs(a.x - W) + Math.abs(a.y - b.y) * 0.4;
        const scoreC = Math.abs(c.x - W) + Math.abs(c.y - b.y) * 0.4;
        return scoreC < scoreA ? c : a;
      });
      kickBall(match, p, mate.x + mate.vx * 0.2, mate.y + mate.vy * 0.2, CONFIG.passPower);
    } else {
      // Gentle dribble touch in the run direction.
      b.x = p.x + p.dirX * (CONFIG.playerRadius + CONFIG.ballRadius - 2);
      b.y = p.y + p.dirY * (CONFIG.playerRadius + CONFIG.ballRadius - 2);
      b.vx = p.vx * 0.9; b.vy = p.vy * 0.9;
    }
  }
  // Auto-switch to the outfield player closest to a loose ball.
  if (!mv.active && b.freeTimer > 0.1) match.activeHome = nearestHomeToBall(match);
}

// ---- Step -------------------------------------------------------------------

export function stepMatch(match, input, actions, dt) {
  match.stateTimer -= dt;
  match.shake = Math.max(0, match.shake - dt);
  for (const pt of match.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt;
  }
  match.particles = match.particles.filter((pt) => pt.life > 0);

  if (match.state === 'title') {
    if (actions.start) { match.state = 'countdown'; match.stateTimer = CONFIG.countdownSeconds; match.elapsed = 0; match.score.home = 0; match.score.away = 0; resetKickoff(match, 'home'); }
    return;
  }
  if (match.state === 'countdown') {
    if (match.stateTimer <= 0) match.state = 'play';
    return;
  }
  if (match.state === 'goal') {
    if (match.stateTimer <= 0) {
      if (match.elapsed >= CONFIG.matchSeconds) { match.state = 'fulltime'; }
      else { resetKickoff(match, match.lastScorer === 'home' ? 'away' : 'home'); match.state = 'countdown'; match.stateTimer = 1.2; }
    }
    stepBall(match, dt, true);
    return;
  }
  if (match.state === 'fulltime') {
    if (actions.start) { match.state = 'title'; match.stateTimer = 0; }
    stepBall(match, dt, true);
    return;
  }

  // play
  match.elapsed += dt;
  if (match.elapsed >= CONFIG.matchSeconds) {
    match.elapsed = CONFIG.matchSeconds;
    match.state = 'fulltime';
    match.whistle = 1;
    return;
  }

  humanControl(match, input, actions, dt);
  for (const p of match.players) {
    if (p.team === 'away') aiControl(match, p, dt);
    else if (p.index !== match.activeHome) aiControl(match, p, dt); // Emerald team-mates help too
  }
  for (const p of match.players) {
    p.kickCooldown = Math.max(0, p.kickCooldown - dt);
    p.x += p.vx * dt; p.y += p.vy * dt;
    clampToPitch(p, CONFIG.playerRadius);
  }
  separatePlayers(match);
  stepBall(match, dt, false);
}

function separatePlayers(match) {
  const ps = match.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = CONFIG.playerRadius * 2;
      if (d > 0 && d < min) {
        const push = (min - d) / 2;
        a.x -= (dx / d) * push; a.y -= (dy / d) * push;
        b.x += (dx / d) * push; b.y += (dy / d) * push;
      }
    }
  }
}

function stepBall(match, dt, celebrateOnly) {
  const b = match.ball;
  b.freeTimer = Math.max(0, b.freeTimer - dt);
  b.x += b.vx * dt; b.y += b.vy * dt;
  const damp = Math.exp(-CONFIG.ballDampPerSecond * dt);
  b.vx *= damp; b.vy *= damp;
  if (Math.hypot(b.vx, b.vy) < 6) { b.vx = 0; b.vy = 0; }

  const midY = TOP + (H - TOP) / 2;
  const inMouth = Math.abs(b.y - midY) < CONFIG.goalWidth / 2;

  if (!celebrateOnly) {
    if (b.x < CONFIG.ballRadius && inMouth) { goalCelebration(match, 'away'); return; }
    if (b.x > W - CONFIG.ballRadius && inMouth) { goalCelebration(match, 'home'); return; }
  }
  if (b.x < CONFIG.ballRadius) { b.x = CONFIG.ballRadius; b.vx = Math.abs(b.vx) * 0.55; }
  if (b.x > W - CONFIG.ballRadius) { b.x = W - CONFIG.ballRadius; b.vx = -Math.abs(b.vx) * 0.55; }
  if (b.y < TOP + CONFIG.ballRadius) { b.y = TOP + CONFIG.ballRadius; b.vy = Math.abs(b.vy) * 0.55; }
  if (b.y > H - CONFIG.ballRadius) { b.y = H - CONFIG.ballRadius; b.vy = -Math.abs(b.vy) * 0.55; }

  // Only keepers block a fast ball with their bodies — outfield players
  // trap it instead, which keeps attacks flowing and goals regular.
  if (!celebrateOnly && b.freeTimer <= 0) {
    for (const p of match.players) {
      if (p.role !== 'GK') continue;
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < CONFIG.playerRadius + CONFIG.ballRadius + 2 && Math.hypot(b.vx, b.vy) > 90) {
        b.vx = (b.x - p.x) * 10; b.vy = (b.y - p.y) * 10;
        b.freeTimer = 0.18;
        burst(match, b.x, b.y, '#ffffff', 4);
      }
    }
  }
}
