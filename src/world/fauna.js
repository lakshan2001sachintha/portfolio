import { Color, Vector3 } from 'three';
import { Builder } from './builder';
import { PALETTE } from './materials';

const V = (x, y, z) => new Vector3(x, y, z);
const C = (hex) => new Color(hex);
const lit = (color, k) => color.clone().multiplyScalar(k);

/** Four-winged glider. Vertex x drives the wing beat in the shader. */
export function glider() {
  const b = new Builder(); const skin = C('#16324a'); const membrane = C('#28698a');
  b.tube([V(0, 0.05, 1.25), V(0, 0.1, 0.8), V(0, 0.06, 0.2), V(0, 0, -0.7), V(0, 0.05, -2.3)], (t) => 0.17 * Math.sin(Math.min(0.2 + t * 1.15, 1) * Math.PI) + 0.015, 7, skin, (t) => lit(PALETTE.cyan, 0.05 + 0.2 * t));
  for (const [z, span, chord] of [[0.45, 2.5, 0.95], [-0.45, 1.6, 0.7]]) {
    for (const s of [-1, 1]) {
      const start = b.count; const n = 7;
      for (let i = 0; i <= n; i += 1) {
        const t = i / n; const sweep = -0.75 * t * t; const scallop = 0.12 * Math.abs(Math.sin(t * 9));
        b.vertex(V(s * span * t, 0.06 + 0.12 * Math.sin(t * 3), z + sweep + 0.12), skin, lit(PALETTE.cyan, 0.35 * t));
        b.vertex(V(s * span * t, 0.05, z + sweep - chord * (1 - t) ** 0.7 - 0.04 + scallop), membrane, lit(PALETTE.violet, 0.3 + 0.35 * t));
      }
      for (let i = 0; i < n; i += 1) { const o = start + i * 2; b.quad(o, o + 1, o + 3, o + 2); }
    }
  }
  return b.build();
}

/** Thumb-sized flier whose wings catch the light. */
export function moth(glow = PALETTE.cyan) {
  const b = new Builder();
  b.tube([V(0, 0, 0.12), V(0, 0.01, 0), V(0, 0, -0.16)], (t) => 0.022 * Math.sin((0.15 + t * 0.8) * Math.PI), 5, C('#0d2b38'), () => lit(glow, 0.8));
  for (const s of [-1, 1]) {
    b.blade(V(0, 0, 0.04), V(s, 0.1, 0.45), 0.3, 0.1, { segments: 3, droop: 0, fold: 0.05, color: C('#1c5a78'), tip: C('#8b6cff'), rib: lit(glow, 0.8), edge: lit(PALETTE.violet, 0.9) });
    b.blade(V(0, 0, -0.03), V(s, 0.05, -0.5), 0.22, 0.08, { segments: 3, droop: 0, fold: 0.05, color: C('#174a66'), tip: C('#45cfe6'), rib: lit(glow, 0.6), edge: lit(glow, 0.7) });
  }
  return b.build();
}

/** Drifting seed of the great willow: a parasol of luminous filaments. */
export function seed() {
  const b = new Builder(); const white = C('#dff6ff');
  b.blob(V(0, 0, 0), 0.05, white, lit(PALETTE.white, 2.4), 1.5, 7);
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * 6.283; const long = i % 2 ? 0.62 : 0.46;
    const path = [0, 0.3, 0.65, 1].map((t) => V(Math.cos(a) * long * Math.sin(t * 1.7), 0.02 + 0.3 * t - 0.42 * t * t, Math.sin(a) * long * Math.sin(t * 1.7)));
    b.tube(path, () => 0.0045, 3, white, (t) => lit(PALETTE.white, 0.35 + t * 0.5));
    b.blob(path[3], 0.014, white, lit(PALETTE.lilac, 2), 1, 4);
  }
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * 6.283;
    b.tube([V(0, 0, 0), V(Math.cos(a) * 0.05, -0.25, Math.sin(a) * 0.05), V(Math.cos(a + 0.6) * 0.09, -0.5, Math.sin(a + 0.6) * 0.09)], () => 0.004, 3, white, (t) => lit(PALETTE.lilac, 0.8 - t * 0.5));
  }
  return b.build();
}

/** Lake dweller: long fins, a lit spine. Length runs along z. */
export function swimmer() {
  const b = new Builder(); const body = C('#123a55');
  b.tube(Array.from({ length: 9 }, (_, i) => V(0, 0, 0.9 - i * 0.24)), (t, a) => (0.15 * Math.sin(Math.min(0.12 + t * 0.95, 1) * Math.PI) ** 0.8 + 0.006) * (1 + 0.4 * Math.abs(Math.sin(a))), 8, body,
    (t, a) => lit(PALETTE.cyan, Math.sin(a) > 0.6 ? 1.3 * (0.4 + 0.6 * Math.sin(t * 22) ** 2) : 0.05));
  for (const s of [-1, 1]) {
    b.blade(V(0, 0, 0.35), V(s, 0, -0.5), 0.75, 0.13, { segments: 4, droop: 0.05, fold: 0.1, color: body, tip: C('#6d5cff'), edge: lit(PALETTE.violet, 0.8), rib: lit(PALETTE.cyan, 0.3) });
    b.blade(V(0, 0, -0.95), V(s * 0.4, 0, -1), 0.7, 0.1, { segments: 4, droop: 0, color: body, tip: C('#6d5cff'), edge: lit(PALETTE.lilac, 0.9) });
  }
  return b.build();
}

/** Shy six-legged browser with freckles of light. */
export function browser() {
  const b = new Builder(); const hide = C('#1b3f52');
  const bright = lit(PALETTE.turquoise, 1.2);
  b.tube([V(0, 0.42, 0.42), V(0, 0.5, 0.2), V(0, 0.52, -0.1), V(0, 0.46, -0.38), V(0, 0.52, -0.62), V(0, 0.72, -0.8)], (t) => 0.155 * Math.sin(Math.min(0.22 + t * 0.85, 1) * Math.PI) + 0.012, 9, hide, (t, a) => (Math.sin(a * 5 + t * 30) > 0.72 && t < 0.8 ? bright : lit(PALETTE.cyan, 0.03)));
  b.tube([V(0, 0.45, 0.36), V(0, 0.62, 0.5), V(0, 0.68, 0.62)], () => 0.06, 7, hide);
  b.blob(V(0, 0.71, 0.66), 0.105, hide, lit(PALETTE.cyan, 0.04), 0.85, 9);
  for (const s of [-1, 1]) {
    b.blob(V(s * 0.075, 0.74, 0.72), 0.03, C('#e8ffff'), lit(PALETTE.white, 0.9), 1, 6);
    b.blade(V(s * 0.05, 0.79, 0.62), V(s * 0.6, 1, -0.5), 0.3, 0.06, { segments: 3, droop: 0.1, color: hide, tip: C('#8b6cff'), edge: lit(PALETTE.violet, 0.9) });
    for (const z of [0.25, -0.05, -0.34]) b.tube([V(s * 0.09, 0.42, z), V(s * 0.24, 0.3, z + 0.05), V(s * 0.2, 0, z)], (t) => 0.036 - t * 0.02, 5, hide);
  }
  return b.build();
}
