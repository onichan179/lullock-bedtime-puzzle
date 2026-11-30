// The state of one Lullock session: eight moon segments around a centre
// moon, each turned away from home. Turn a segment home and it locks with
// a soft chime; the scene dims and the sound quiets a little with every
// lock. When all eight are home the session closes on a breathing cue.
// There is no score, no timer and no fail state.

import { BREATH, SEGMENTS, SNAP_DEGREES } from './config.js';
import { intIn, mulberry32 } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_END = 'end';

/** How far a segment starts from home, in degrees: far, but never trivial. */
const SCRAMBLE_MIN = 24;
const SCRAMBLE_MAX = 68;

/** One segment: its home angle, how far it is turned from home, its lock. */
function makeSegment(index, rng) {
  const home = (index * 360) / SEGMENTS;
  const sign = rng() < 0.5 ? -1 : 1;
  const offset = sign * (SCRAMBLE_MIN + rng() * (SCRAMBLE_MAX - SCRAMBLE_MIN));
  return {
    index,
    home,
    offset,
    locked: false,
    // A small pattern seed, so each segment's face is its own.
    dots: intIn(rng, 2, 4),
    arc: rng() < 0.5,
    crescent: rng() < 0.5,
  };
}

/** A fresh session. `seed` fixes the scramble and the stars. */
export function createWorld(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rng() * 1280, y: rng() * 720, r: 0.6 + rng() * 1.4, tw: rng() * Math.PI * 2 });
  }
  return {
    seed,
    phase: PHASE_TITLE,
    time: 0,
    segments: Array.from({ length: SEGMENTS }, (_, i) => makeSegment(i, rng)),
    selected: 0,
    breath: { index: 0, part: 'in', t: 0 },
    stars,
    justLocked: -1,
  };
}

/** How many segments are home, 0..8. */
export function lockedCount(world) {
  let n = 0;
  for (const s of world.segments) if (s.locked) n += 1;
  return n;
}

/** Progress of the wind-down, 0..1. */
export function progress(world) {
  return lockedCount(world) / SEGMENTS;
}

/** The segment's absolute angle on the wheel, in degrees. */
export function segmentAngle(segment) {
  return segment.home + segment.offset;
}

/** Turn the selected segment by `delta` degrees (positive = clockwise). */
export function turnSelected(world, delta) {
  if (world.phase !== PHASE_PLAY) return false;
  const seg = world.segments[world.selected];
  if (seg.locked) return false;
  seg.offset += delta;
  // Keep the offset in -180..180 so the snap check stays simple.
  while (seg.offset > 180) seg.offset -= 360;
  while (seg.offset < -180) seg.offset += 360;
  if (Math.abs(seg.offset) <= SNAP_DEGREES) {
    seg.offset = 0;
    seg.locked = true;
    world.justLocked = seg.index;
    if (lockedCount(world) === SEGMENTS) {
      world.phase = PHASE_BREATH;
      world.breath = { index: 0, part: 'in', t: 0 };
    }
    return true;
  }
  return false;
}

/** Pick a segment by index; locked ones can be looked at, not turned. */
export function selectSegment(world, index) {
  world.selected = ((index % SEGMENTS) + SEGMENTS) % SEGMENTS;
}

/** Leave the title screen and begin the slow puzzle. */
export function begin(world) {
  if (world.phase === PHASE_TITLE) world.phase = PHASE_PLAY;
}

/** Step the breathing cue forward; called with seconds since last frame. */
export function update(world, dt) {
  world.time += dt;
  if (world.phase !== PHASE_BREATH) return;
  const b = world.breath;
  b.t += dt;
  const span = b.part === 'in' ? BREATH.inhale : BREATH.exhale;
  if (b.t >= span) {
    b.t = 0;
    if (b.part === 'in') {
      b.part = 'out';
    } else {
      b.part = 'in';
      b.index += 1;
      if (b.index >= BREATH.count) world.phase = PHASE_END;
    }
  }
}

/** How far through the current breath we are, 0..1, for the drawing. */
export function breathPhase(world) {
  const b = world.breath;
  const span = b.part === 'in' ? BREATH.inhale : BREATH.exhale;
  return { part: b.part, t: Math.min(1, b.t / span), index: b.index };
}

/** Skip the rest of the breathing cue and rest. */
export function finishBreath(world) {
  if (world.phase === PHASE_BREATH) world.phase = PHASE_END;
}

/** Shuffle a new puzzle with the same seed rules, back to the title. */
export function reshuffle(world) {
  const fresh = createWorld(world.seed + 1);
  fresh.seed = world.seed + 1;
  Object.assign(world, fresh);
}
