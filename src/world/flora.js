import { Color, Vector3 } from 'three';
import { Builder } from './builder';
import { fbm, noise, rng } from './random';
import { PALETTE } from './materials';

const V = (x, y, z) => new Vector3(x, y, z);
const C = (hex) => new Color(hex);
const lit = (color, k) => color.clone().multiplyScalar(k);
const BARK = C('#ffffff');

/** An ancient tree: fluted trunk, buttress roots, reaching limbs. */
export function growTree({ seed, height, radius, limbs = 8, roots = 7, spread = 0.55, sides = 14, stride = 1 }) {
  const random = rng(seed);
  const trunk = new Builder();
  const clusters = [];
  const phase = random() * 6; const flutes = 5 + Math.floor(random() * 3);
  const spine = Array.from({ length: 16 }, (_, i) => {
    const t = i / 15;
    return V((noise(t * 2.4, seed) - 0.5) * height * 0.16 * t, -1 + t * (height + 1), (noise(t * 2.4, seed + 9) - 0.5) * height * 0.16 * t);
  });
  const girth = (t) => radius * ((1 - t * 0.72) + 1.15 * Math.exp(-t * 15));
  trunk.tube(spine, (t, a) => girth(t) * (1 + (0.1 + 0.34 * Math.exp(-t * 9)) * Math.sin(a * flutes + t * 7 + phase) + (noise(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, t * 9 + seed) - 0.5) * 0.25), sides, BARK);

  for (let i = 0; i < roots; i += 1) {
    const a = (i / roots) * Math.PI * 2 + random() * 0.6;
    const reach = radius * (3 + random() * 3.4) * stride; const bend = (random() - 0.5) * 1.5;
    const points = Array.from({ length: 9 }, (_, k) => {
      const t = k / 8; const d = radius * 0.5 + reach * t; const b = a + bend * t * t;
      return V(Math.cos(b) * d, radius * 1.9 * (1 - t) ** 2.6 + 0.3 * Math.sin(t * 9 + i) * (1 - t) - t * 0.9, Math.sin(b) * d);
    });
    trunk.tube(points, (t) => radius * (0.44 * (1 - t) + 0.05), 7, BARK);
  }

  const at = (t) => { const f = t * 15; const i = Math.min(Math.floor(f), 14); return spine[i].clone().lerp(spine[i + 1], f - i); };
  for (let i = 0; i < limbs; i += 1) {
    const t = 0.46 + (i / limbs) * 0.52; const a = i * 2.4 + random();
    const length = height * spread * (1.15 - t * 0.62) * (0.75 + random() * 0.5);
    const from = at(t); const lift = 0.25 + random() * 0.5;
    const path = Array.from({ length: 8 }, (_, k) => {
      const s = k / 7; const b = a + Math.sin(s * 3 + i) * 0.35;
      return V(from.x + Math.cos(b) * length * s, from.y + length * lift * s ** 1.4 + Math.sin(s * 6 + i) * length * 0.04, from.z + Math.sin(b) * length * s);
    });
    trunk.tube(path, (s) => girth(t) * 0.55 * (1 - s) + 0.06, 6, BARK);
    for (const s of [3, 5]) {
      const b = a + (s === 3 ? 0.9 : -0.8); const l = length * 0.42; const f = path[s];
      const twig = Array.from({ length: 4 }, (_, k) => V(f.x + Math.cos(b) * l * (k / 3), f.y + l * 0.4 * (k / 3), f.z + Math.sin(b) * l * (k / 3)));
      trunk.tube(twig, (u) => girth(t) * 0.22 * (1 - u) + 0.04, 5, BARK);
      clusters.push({ at: twig[3], size: length * 0.24 + 0.8 });
    }
    clusters.push({ at: path[7], size: length * 0.3 + 0.9 }, { at: path[5].clone().add(V(0, length * 0.1, 0)), size: length * 0.24 + 0.7 });
  }
  clusters.push({ at: at(1).add(V(0, radius, 0)), size: height * 0.11 });
  return { geometry: trunk.build(), clusters, height, radius };
}

/** A dome of real leaves, instanced to make every crown. */
export function leafCluster(seed, leaves = 54, bulk = 1, segments = 2) {
  const random = rng(seed); const b = new Builder();
  for (let i = 0; i < leaves; i += 1) {
    const a = random() * Math.PI * 2; const h = random() * 1.5 - 0.5; const r = Math.sqrt(Math.max(1 - h * h, 0.1)) * (0.45 + random() * 0.5);
    const from = V(Math.cos(a) * r, h * 0.62, Math.sin(a) * r);
    const out = from.clone().add(V(0, 0.25, 0)).normalize();
    const shade = C('#0d4a44').lerp(C('#2a8a63'), random()).multiplyScalar(0.45 + (h + 0.5) * 0.5);
    b.blade(from, out, (0.42 + random() * 0.3) * bulk, (0.1 + random() * 0.07) * bulk * bulk, {
      segments, droop: 0.5, color: shade, tip: shade.clone().lerp(C('#4fb6a0'), 0.35),
      edge: i % 9 === 0 ? lit(PALETTE.turquoise, 0.35) : undefined,
    });
  }
  const g = b.build();
  // Soften the crown's shading by leaning normals outwards.
  const n = g.attributes.normal; const p = g.attributes.position; const t = V();
  for (let i = 0; i < n.count; i += 1) {
    t.fromBufferAttribute(p, i).normalize().multiplyScalar(1.6);
    t.x += n.getX(i); t.y += Math.abs(n.getY(i)); t.z += n.getZ(i);
    t.normalize(); n.setXYZ(i, t.x, t.y, t.z);
  }
  return g;
}

export function fern(seed) {
  const random = rng(seed); const b = new Builder();
  const fronds = 8;
  for (let f = 0; f < fronds; f += 1) {
    const a = (f / fronds) * 6.283 + random() * 0.5; const length = 1.5 + random() * 0.9; const rise = 0.95 + random() * 0.4;
    const spine = (t) => V(Math.cos(a) * length * t, rise * Math.sin(t * 2.1) * 0.9, Math.sin(a) * length * t);
    b.tube(Array.from({ length: 6 }, (_, i) => spine(i / 5)), (t) => 0.022 * (1 - t) + 0.004, 3, C('#0b3a3a'), (t) => lit(PALETTE.cyan, 0.15 + t * 0.7));
    for (let i = 2; i <= 11; i += 1) {
      const t = i / 11.5; const from = spine(t); const ahead = spine(Math.min(t + 0.05, 1)).sub(from).normalize();
      const across = V(-Math.sin(a), 0, Math.cos(a)); const size = 0.5 * Math.sin(Math.min(t * 1.05 + 0.12, 1) * Math.PI) + 0.07;
      for (const s of [-1, 1]) {
        b.blade(from, across.clone().multiplyScalar(s).add(ahead.clone().multiplyScalar(0.55)), size, size * 0.14, {
          segments: 2, droop: 0.3, color: C('#0a3d3c'), tip: C('#1b8474'), rib: lit(PALETTE.turquoise, 0.1 + t * 0.35),
        });
      }
    }
  }
  return b.build();
}

/** The touch-shy spiral. `along` lets the shader wind it shut. */
export function spiral() {
  const b = new Builder(); const along = [];
  const deep = C('#5b2a86'); const pale = C('#b48cff');
  b.tube([V(0, -0.3, 0), V(0.03, 0.4, 0), V(0, 0.8, 0.02)], (t) => 0.09 - t * 0.04, 6, C('#123b40'));
  while (along.length < b.count) along.push(0);
  const steps = 88; const start = b.count;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; const a = t * 2.7 * 6.283; const r = 0.09 + t ** 1.25 * 1.05; const y = 0.6 + t * 1.75;
    for (const [k, w] of [[0.18, 0], [0.62, 1], [1, 2]]) {
      const ripple = w === 2 ? Math.sin(a * 5) * 0.03 : 0;
      b.vertex(V(Math.cos(a) * r * k, y - (1 - k) * 0.3 * (0.4 + t) + ripple, Math.sin(a) * r * k), deep.clone().lerp(pale, k * (0.35 + t * 0.4)), w === 2 ? lit(PALETTE.lilac, 1.15) : lit(PALETTE.violet, 0.1 + 0.1 * w));
      along.push(t);
    }
  }
  for (let i = 0; i < steps; i += 1) {
    const o = start + i * 3;
    b.quad(o, o + 3, o + 4, o + 1); b.quad(o + 1, o + 4, o + 5, o + 2);
  }
  b.extra.along = along;
  return b.build();
}

export function mushrooms(seed, glow = PALETTE.cyan) {
  const random = rng(seed); const b = new Builder();
  for (let i = 0; i < 5; i += 1) {
    const a = random() * 6.283; const d = i ? 0.25 + random() * 0.45 : 0; const h = (i ? 0.35 : 0.95) + random() * 0.45; const r = 0.17 + h * 0.3;
    const foot = V(Math.cos(a) * d, -0.1, Math.sin(a) * d); const top = foot.clone().add(V((random() - 0.5) * 0.25, h, (random() - 0.5) * 0.25));
    b.tube([foot, foot.clone().lerp(top, 0.5).add(V(0.03, 0, 0)), top], (t) => 0.05 * h + 0.03 * (1 - t), 7, C('#9fc4cc'), (t) => lit(glow, 0.05 + t * 0.35));
    b.lathe([[0.02, 0.36 * r], [0.38 * r, 0.32 * r], [0.75 * r, 0.12 * r], [r, -0.16 * r], [0.93 * r, -0.2 * r], [0.5 * r, -0.08 * r], [0.05, 0]].map(([x, y]) => [x, y + 0.03]), 14,
      (t) => (t < 0.6 ? C('#22405e').lerp(C('#4b7da0'), t) : C('#bfeaf2')),
      (t, k) => (t > 0.6 ? lit(glow, 1.5 * (0.55 + 0.45 * Math.sin(k * 14))) : lit(glow, Math.sin(k * 7 + t * 20) > 0.75 ? 0.7 : 0.03)),
      { origin: top });
  }
  return b.build();
}

export function flower(seed, glow = PALETTE.violet) {
  const random = rng(seed); const b = new Builder();
  for (let s = 0; s < 3; s += 1) {
    const a = s * 2.1 + random(); const h = 0.9 + random() * 0.9; const lean = 0.35;
    const stem = [0, 0.35, 0.7, 1].map((t) => V(Math.cos(a) * lean * t * t * h + Math.cos(a) * 0.1, h * t, Math.sin(a) * lean * t * t * h + Math.sin(a) * 0.1));
    b.tube(stem, () => 0.022, 5, C('#0f4840'), (t) => lit(glow, 0.1 * t));
    const head = stem[3]; const face = V(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize();
    for (let ring = 0; ring < 2; ring += 1) {
      for (let i = 0; i < 7; i += 1) {
        const p = (i / 7) * 6.283 + ring * 0.45;
        const out = V(Math.cos(p), 0.35 + ring * 0.7, Math.sin(p)).normalize().add(face.clone().multiplyScalar(0.3));
        b.blade(head, out, 0.38 - ring * 0.1, 0.085, { segments: 3, droop: 0.35, fold: 0.5, color: C('#33206b'), tip: C('#a98bff'), rib: lit(glow, 0.75), edge: lit(glow, 0.16) });
      }
    }
    b.blob(head.clone().add(V(0, 0.07, 0)), 0.055, C('#eafcff'), lit(PALETTE.white, 1.6));
    b.blade(stem[1], V(Math.cos(a + 1.6), 0.5, Math.sin(a + 1.6)), 0.55, 0.12, { color: C('#0c4b43'), tip: C('#1e8b75'), rib: lit(PALETTE.turquoise, 0.25) });
  }
  return b.build();
}

/** Wide leaves with luminous ribs. */
export function broadleaf(seed) {
  const random = rng(seed); const b = new Builder();
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * 6.283 + random() * 0.4; const tall = 0.7 + random() * 0.9;
    const top = V(Math.cos(a) * 0.35, tall, Math.sin(a) * 0.35);
    b.tube([V(0, -0.1, 0), V(top.x * 0.4, tall * 0.6, top.z * 0.4), top], () => 0.025, 4, C('#0d4a45'), (t) => lit(PALETTE.turquoise, 0.25 * t));
    b.blade(top, V(Math.cos(a), 0.35, Math.sin(a)), 1.25 + random() * 0.5, 0.36, {
      segments: 6, droop: 0.65, fold: 0.28, color: C('#0a3a3a'), tip: C('#17705f'), rib: lit(i % 3 ? PALETTE.turquoise : PALETTE.cyan, 0.8), edge: lit(PALETTE.blue, 0.05),
    });
  }
  return b.build();
}

export function grass(seed) {
  const random = rng(seed); const b = new Builder();
  for (let i = 0; i < 16; i += 1) {
    const a = random() * 6.283; const d = random() * 0.45; const h = 0.35 + random() * 0.55;
    b.blade(V(Math.cos(a) * d, -0.05, Math.sin(a) * d), V(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4), h, 0.022, {
      segments: 2, droop: 0.25, color: C('#07302e'), tip: C('#1d7f6d'), up: V(Math.cos(a), 0, Math.sin(a)), edge: i % 6 === 0 ? lit(PALETTE.turquoise, 0.45) : undefined,
    });
  }
  return b.build();
}

/** Tall stalks that carry lanterns. */
export function lantern(seed, glow = PALETTE.turquoise) {
  const random = rng(seed); const b = new Builder();
  for (let i = 0; i < 4; i += 1) {
    const a = i * 1.7 + random(); const h = 1.6 + random() * 1.7; const lean = 0.5 + random() * 0.4;
    const path = Array.from({ length: 7 }, (_, k) => { const t = k / 6; return V(Math.cos(a) * lean * t * t, h * Math.sin(t * 1.75), Math.sin(a) * lean * t * t); });
    b.tube(path, (t) => 0.035 * (1 - t) + 0.008, 5, C('#0e3f44'), (t) => lit(glow, 0.3 * t * t));
    b.lathe([[0.01, 0.16], [0.09, 0.07], [0.13, -0.06], [0.08, -0.2], [0.01, -0.25]], 8, C('#8fe9dd'), (t) => lit(glow, 0.7 + t * 1.1), { origin: path[6].clone().add(V(0, -0.12, 0)) });
  }
  return b.build();
}

/** Hanging vine; grows down from the origin. Strands of the great willow too. */
export function vine(length, glow, beads = 7, leafy = true) {
  const b = new Builder(); const n = 11;
  b.tube(Array.from({ length: n }, (_, i) => V(Math.sin(i * 0.9) * 0.09, (-length * i) / (n - 1), Math.cos(i * 1.1) * 0.09)), (t) => 0.035 * (1 - t) + 0.012, 4, C('#0c3438'), (t) => lit(glow, 0.12 + t * 0.4));
  for (let i = 1; i <= beads; i += 1) {
    const y = (-length * i) / beads;
    b.blob(V(Math.sin(i * 0.9 * 1.4) * 0.09, y, 0), 0.05 + (i / beads) * 0.055, C('#d9f8ff'), lit(glow, 0.7 + (i / beads) * 1.2), 1.7, 5);
    if (leafy) for (const s of [-1, 1]) b.blade(V(0, y + 0.3, 0), V(s, -0.4, Math.sin(i * 2) * 0.8), 0.3, 0.07, { segments: 2, color: C('#0b4a44'), tip: C('#1f8f79') });
  }
  return b.build();
}

export function boulder(seed) {
  const b = new Builder(); const profile = [];
  for (let i = 0; i <= 11; i += 1) { const a = (i / 11) * Math.PI; profile.push([Math.sin(a) + 0.001, Math.cos(a) * 0.72]); }
  b.lathe(profile.reverse(), 16, C('#ffffff'), null, { wobble: (t, a) => 0.6 + fbm(Math.cos(a) * 1.3 + seed, t * 3.5, Math.sin(a) * 1.3 + 5, 4) * 0.95 });
  return b.build();
}

/**
 * A floating mountain: craggy cliffs narrowing to a hanging root of rock.
 * Returns points on the top and rim for planting.
 */
export function skyRock({ seed, radius, depth, peak = 0.35, rings = 40, sides = 52 }) {
  const b = new Builder(); const top = []; const rim = []; const p = V();
  const outline = (a) => 0.72 + fbm(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4 + seed, 1, 4) * 0.62;
  for (let j = 0; j <= rings; j += 1) {
    const s = j / rings;
    for (let k = 0; k < sides; k += 1) {
      const a = (k / sides) * Math.PI * 2; const edge = outline(a) * radius;
      if (s < 0.34) {
        const t = s / 0.34; const r = edge * t;
        const h = (fbm(Math.cos(a) * t * 2 + seed, Math.sin(a) * t * 2, 3, 4) - 0.32) * radius * peak * 2.4 * (1 - t ** 3);
        p.set(Math.cos(a) * r, h, Math.sin(a) * r);
      } else {
        const t = (s - 0.34) / 0.66;
        const crag = fbm(Math.cos(a) * 2.3 + seed, t * 5, Math.sin(a) * 2.3 + 8, 5) - 0.45;
        const taper = (1 - t) ** 0.72 * (1 - 0.22 * Math.sin(t * 11 + seed) * (1 - t));
        const r = Math.max(edge * (taper + crag * 0.7 * (0.35 + t) * (1 - t * 0.6)), 0.02) * (t > 0.995 ? 0.05 : 1);
        p.set(Math.cos(a) * r, -depth * t ** 1.15 - (1 - Math.min(t * 8, 1)) * 0.0, Math.sin(a) * r);
      }
      b.vertex(p, BARK);
      if (s > 0.02 && s < 0.29 && (j * 7 + k * 5) % 11 === 0) top.push(p.clone());
      if (Math.abs(s - 0.375) < 0.5 / rings && k % 2 === 0) rim.push(p.clone());
    }
  }
  for (let j = 0; j < rings; j += 1) {
    for (let k = 0; k < sides; k += 1) {
      const a = j * sides + k; const c = j * sides + ((k + 1) % sides);
      b.quad(a, c, c + sides, a + sides);
    }
  }
  return { geometry: b.build(), top, rim, edge: (a) => outline(a) * radius };
}

/** A natural stone arch over the trail. */
export function arch(seed, span, rise, thick) {
  const b = new Builder();
  const points = Array.from({ length: 30 }, (_, i) => { const a = Math.PI * (i / 29); return V(-Math.cos(a) * span, Math.sin(a) * rise - 1.5, Math.sin(a * 3 + seed) * 0.6); });
  b.tube(points, (t, a) => thick * (0.7 + 0.75 * Math.abs(t - 0.5) * 2) * (0.6 + fbm(Math.cos(a) + t * 6 + seed, Math.sin(a), t * 4, 4) * 0.95), 16, BARK);
  return b.build();
}
