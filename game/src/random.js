// A tiny seeded random generator, so a seed always shuffles the same way
// and a screenshot of a seeded session is reproducible.

/** Mulberry32: a small deterministic generator. Returns 0..1. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [min, max] from the generator. */
export function intIn(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
