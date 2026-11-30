// Lullock's loop: fit the 1280x720 field to the window, step the world,
// draw it. A ?shot=start|play|breath|end query freezes the game in that
// scene, so screenshots are the real game, not a mock-up.

import { FIELD } from './config.js';
import { PHASE_BREATH, createWorld, update } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { playBreathSwell, setCalm } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7') || 7;
const shot = params.get('shot') || '';

const world = createWorld(seed);
window.__lullock = world;

let frozen = false;
if (shot) {
  stageShot(shot, world);
  frozen = true;
}

function fit() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function draw() {
  ctx.save();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  render(ctx, world);
  ctx.restore();
}

bindInput(canvas, world, draw);

let last = performance.now();
let lastBreathPart = world.breath.part;
let lastBreathIndex = world.breath.index;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    update(world, dt);
    if (world.phase === PHASE_BREATH) {
      if (world.breath.part !== lastBreathPart || world.breath.index !== lastBreathIndex) {
        lastBreathPart = world.breath.part;
        lastBreathIndex = world.breath.index;
        playBreathSwell(world.breath.part === 'in');
        setCalm(1);
      }
    }
    draw();
  }
  requestAnimationFrame(frame);
}

fit();
window.addEventListener('resize', fit);
draw();
requestAnimationFrame(frame);
