import { Color, Vector3 } from 'three';
import { Builder } from './builder';
import { PALETTE } from './materials';

const V = (x, y, z) => new Vector3(x, y, z);
const lit = (color, k) => color.clone().multiplyScalar(k);

/** Floating leaf with a notch and luminous ribs. */
export function pad() {
  const b = new Builder(); const n = 26; const middle = b.vertex(V(0, 0.02, 0), new Color('#1f7f72'), lit(PALETTE.turquoise, 0.7)); let before;
  for (let i = 0; i <= n; i += 1) {
    const a = 0.22 + (i / n) * 5.84; const rib = i % 4 === 0;
    const inner = b.vertex(V(Math.cos(a) * 0.55, 0.01, Math.sin(a) * 0.55), new Color('#0c4a48'), lit(PALETTE.turquoise, rib ? 0.6 : 0.03));
    const outer = b.vertex(V(Math.cos(a), 0.05, Math.sin(a)), new Color('#12605a'), lit(PALETTE.cyan, rib ? 0.45 : 0.12));
    if (before) { b.tri(middle, inner, before[0]); b.quad(before[0], inner, outer, before[1]); }
    before = [inner, outer];
  }
  return b.build();
}

/** A lit bloom resting on a pad: the stepping lights over the lake. */
export function lotus() {
  const b = new Builder();
  b.lathe([[0.95, 0.03], [0.9, 0.06], [0.01, 0.05]], 20, new Color('#0f5551'), (t) => lit(PALETTE.turquoise, t < 0.4 ? 0.6 : 0.08));
  for (let ring = 0; ring < 3; ring += 1) {
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * 6.283 + ring * 0.35;
      b.blade(V(0, 0.08, 0), V(Math.cos(a), 0.35 + ring * 0.65, Math.sin(a)), 0.62 - ring * 0.1, 0.13, { segments: 4, droop: -0.15, fold: 0.5, color: new Color('#5a3f9e'), tip: new Color('#e6d4ff'), rib: lit(PALETTE.lilac, 0.75), edge: lit(PALETTE.lilac, 0.2) });
    }
  }
  b.blob(V(0, 0.2, 0), 0.1, new Color('#ffffff'), lit(PALETTE.white, 1.7), 1, 9);
  return b.build();
}
