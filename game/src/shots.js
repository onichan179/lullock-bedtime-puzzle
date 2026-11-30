// The screenshot scenes behind ?shot=start|play|breath|end. Each one is the
// real game in a real state — a fresh world, then segments turned home by
// the same rule the player uses — so the frame is what a session really
// looks like, and the same seed always gives the same frame.

import { PHASE_BREATH, PHASE_END, PHASE_PLAY, PHASE_TITLE, createWorld, turnSelected } from './world.js';

/** Turn segment `index` home by the game's own slow rule. */
function settle(world, index) {
  world.selected = index;
  let guard = 0;
  while (!world.segments[index].locked && guard < 400) {
    const off = world.segments[index].offset;
    turnSelected(world, off > 0 ? -2 : 2);
    guard += 1;
  }
}

/**
 * Set `world` to the named scene and return the phase to draw.
 * start: title over a fresh wheel. play: four segments home, scene dimmed.
 * breath: all eight home, mid-way through the first slow breath.
 * end: the breathing cue finished, the good-night screen.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    world.phase = PHASE_PLAY;
    for (let i = 0; i < 4; i += 1) settle(world, i * 2);
    world.selected = 1;
    return PHASE_PLAY;
  }
  if (name === 'breath') {
    world.phase = PHASE_PLAY;
    for (let i = 0; i < 8; i += 1) settle(world, i);
    // Mid-inhale of the first breath: the circle is visibly growing.
    world.breath = { index: 0, part: 'in', t: 2 };
    return PHASE_BREATH;
  }
  if (name === 'end') {
    world.phase = PHASE_PLAY;
    for (let i = 0; i < 8; i += 1) settle(world, i);
    world.phase = PHASE_END;
    return PHASE_END;
  }
  return PHASE_TITLE;
}

export function freshShotWorld(seed) {
  return createWorld(seed);
}
