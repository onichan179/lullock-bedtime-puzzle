// Pointer and keyboard input. Dragging turns the selected segment slowly:
// the pointer's angle around the centre moon is followed, a few degrees at
// a time, so the wheel can never spin fast.

import { CENTRE, KEY_TURN_DEGREES, MAX_TURN_DEGREES_PER_SECOND, WHEEL } from './config.js';
import { begin, finishBreath, reshuffle, selectSegment, turnSelected } from './world.js';
import { ensureAudio, playChime, setCalm, toggleMute } from './audio.js';
import { lockedCount, progress } from './world.js';

function pointerAngle(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 1280 - CENTRE.x;
  const y = ((e.clientY - rect.top) / rect.height) * 720 - CENTRE.y;
  return { angle: Math.atan2(y, x), dist: Math.hypot(x, y) };
}

/** Which segment, if any, sits under this pointer angle and distance. */
function segmentAt(world, angle, dist) {
  if (dist < WHEEL.inner - 14 || dist > WHEEL.outer + 14) return -1;
  let deg = (angle * 180) / Math.PI + 90;
  while (deg < 0) deg += 360;
  while (deg >= 360) deg -= 360;
  let best = -1;
  let bestGap = 360;
  for (const seg of world.segments) {
    const a = ((seg.home + seg.offset) % 360 + 360) % 360;
    let gap = Math.abs(deg - a);
    if (gap > 180) gap = 360 - gap;
    if (gap < bestGap) {
      bestGap = gap;
      best = seg.index;
    }
  }
  return bestGap <= 22 ? best : -1;
}

function afterTurn(world, locked) {
  if (locked) {
    playChime();
    setCalm(progress(world));
  }
}

/** Wire the canvas and keys to `world`. `onFrame` is called after any change. */
export function bindInput(canvas, world, onFrame) {
  let dragging = false;
  let lastAngle = 0;
  let lastTime = 0;

  function angleDelta(now, next) {
    let d = next - now;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return (d * 180) / Math.PI;
  }

  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    if (world.phase === 'title') {
      begin(world);
      setCalm(0);
      onFrame();
      return;
    }
    if (world.phase === 'breath') {
      finishBreath(world);
      onFrame();
      return;
    }
    if (world.phase === 'end') {
      reshuffle(world);
      onFrame();
      return;
    }
    const { angle, dist } = pointerAngle(e, canvas);
    const hit = segmentAt(world, angle, dist);
    if (hit >= 0) {
      selectSegment(world, hit);
      dragging = true;
      lastAngle = angle;
      lastTime = performance.now();
      canvas.setPointerCapture(e.pointerId);
    }
    onFrame();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || world.phase !== 'play') return;
    const { angle } = pointerAngle(e, canvas);
    const now = performance.now();
    const dt = Math.max(0.001, (now - lastTime) / 1000);
    let delta = angleDelta(lastAngle, angle);
    const cap = MAX_TURN_DEGREES_PER_SECOND * dt;
    if (delta > cap) delta = cap;
    if (delta < -cap) delta = -cap;
    lastAngle = angle;
    lastTime = now;
    afterTurn(world, turnSelected(world, delta));
    onFrame();
  });

  const stop = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  canvas.addEventListener('wheel', (e) => {
    if (world.phase !== 'play') return;
    e.preventDefault();
    ensureAudio();
    const delta = e.deltaY > 0 ? 1.5 : -1.5;
    afterTurn(world, turnSelected(world, delta));
    onFrame();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      ensureAudio();
      toggleMute();
      onFrame();
      return;
    }
    if (world.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      ensureAudio();
      begin(world);
      onFrame();
      return;
    }
    if (world.phase === 'breath' && (e.key === ' ' || e.key === 'b' || e.key === 'B')) {
      finishBreath(world);
      onFrame();
      return;
    }
    if (world.phase === 'end' && (e.key === 'Enter' || e.key === ' ')) {
      reshuffle(world);
      onFrame();
      return;
    }
    if (world.phase !== 'play') return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      ensureAudio();
      const delta = e.key === 'ArrowRight' ? KEY_TURN_DEGREES : -KEY_TURN_DEGREES;
      afterTurn(world, turnSelected(world, delta));
      onFrame();
    } else if (e.key >= '1' && e.key <= '8') {
      selectSegment(world, Number(e.key) - 1);
      onFrame();
    } else if (e.key === 'r' || e.key === 'R') {
      reshuffle(world);
      onFrame();
    }
  });

  // Keep the status line honest for screen readers.
  const status = document.getElementById('status');
  if (status) {
    const say = () => {
      status.textContent = `Lullock: ${lockedCount(world)} dari 8 potong bulan sudah pulang.`;
    };
    canvas.addEventListener('pointerup', say);
  }
}
