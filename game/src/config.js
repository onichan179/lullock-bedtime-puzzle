// Lullock — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };
export const CENTRE = { x: 640, y: 360 };
export const WHEEL = { inner: 118, outer: 296, guide: 322 };
export const SEGMENTS = 8;

/** A segment snaps home when its offset is this close, in degrees. */
export const SNAP_DEGREES = 5;
/** Slowest the wheel is allowed to turn, in degrees per second of drag. */
export const MAX_TURN_DEGREES_PER_SECOND = 90;
/** Degrees a single arrow-key press turns the selected segment. */
export const KEY_TURN_DEGREES = 2;

/** How much the scene darkens and quiets when every segment is home. */
export const DIM = { light: 0.55, volume: 0.28 };

/** The closing breathing cue: three slow breaths, seconds each. */
export const BREATH = { count: 3, inhale: 4, exhale: 6 };

export const PALETTE = {
  skyTop: '#1c2340',
  skyBottom: '#0b0e1e',
  star: '#dfe6ff',
  moon: '#f6ead0',
  moonGlow: '#f6ead0',
  guide: '#8f9bbd',
  text: '#e9e4d6',
  muted: '#9aa3c0',
  panel: '#141a30',
  // One soft hue per segment; all low-saturation so nothing shouts.
  segments: ['#7fa8c9', '#8fb8a8', '#c9a87f', '#b08fc9', '#c98f9b', '#8fa8c9', '#a8c98f', '#c9b87f'],
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
