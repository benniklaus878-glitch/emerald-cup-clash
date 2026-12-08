// Emerald Cup Clash — entry point. Wires input, the match world and the
// renderer into a requestAnimationFrame loop with a fixed-step update so
// play speed is the same on every machine.

import { CONFIG } from './config.js';
import { Input } from './input.js';
import { createMatch, stepMatch } from './world.js';
import { drawMatch } from './render.js';
import { stageScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.pitchWidth;
canvas.height = CONFIG.pitchHeight;

const input = new Input(canvas);
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let match = createMatch();
if (shotName) {
  // Screenshot scenes show the pitch alone, edge to edge.
  for (const el of document.querySelectorAll('header, footer')) el.style.display = 'none';
  document.body.style.justifyContent = 'center';
  stageScene(match, shotName);
  drawMatch(ctx, match);
  document.body.dataset.shotReady = shotName;
} else {
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 120;
  function frame(now) {
    let dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    acc += dt;
    const actions = input.consume();
    // Start key also works from the title/full-time screens inside stepMatch.
    while (acc >= STEP) {
      stepMatch(match, input, actions, STEP);
      acc -= STEP;
      // Only the first sub-step may consume a button press.
      actions.shoot = actions.pass = actions.switchPlayer = actions.start = actions.mouseClicked = false;
    }
    drawMatch(ctx, match);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export { match };
