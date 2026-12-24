// Small deterministic noise toolkit so the world is identical on every visit.

export function rng(seed) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const fade = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/** Value noise in 0..1. */
export function noise(x, y, z = 0) {
  const ix = Math.floor(x); const iy = Math.floor(y); const iz = Math.floor(z);
  const u = fade(x - ix); const v = fade(y - iy); const w = fade(z - iz);
  const layer = (k) => mix(
    mix(hash(ix, iy, k), hash(ix + 1, iy, k), u),
    mix(hash(ix, iy + 1, k), hash(ix + 1, iy + 1, k), u), v);
  return mix(layer(iz), layer(iz + 1), w);
}

export function fbm(x, y, z = 0, octaves = 4) {
  let sum = 0; let amp = 0.5;
  for (let i = 0; i < octaves; i += 1) {
    sum += amp * noise(x, y, z);
    x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; z = z * 2.03 + 3.7;
    amp *= 0.5;
  }
  return sum;
}

export const smoothstep = (a, b, x) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
