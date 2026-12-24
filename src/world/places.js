import {
  AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3,
} from 'three';
import { Builder } from './builder';
import { arch, boulder, broadleaf, fern, flower, growTree, mushrooms, skyRock, vine } from './flora';
import { enhance, PALETTE, shine } from './materials';
import { GROVE, groundHeight, ISLANDS, LANDMARKS, RUINS } from './layout';
import { rng } from './random';
import { place, scatter } from './scatter';
import { createFall } from './water';

const V = (x, y, z) => new Vector3(x, y, z);
const C = (hex) => new Color(hex);
const lit = (color, k) => color.clone().multiplyScalar(k);
const STONE = C('#8795a8');

const solid = (geometry, material, cast = true) => {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = cast; mesh.receiveShadow = true;
  return mesh;
};

/* ---------- text and pictures inside the world ---------- */
export function createLabel(text, height = 0.52, tint = '#eafcff') {
  const canvas = document.createElement('canvas'); const g = canvas.getContext('2d');
  const font = '600 60px "Hanken Grotesk", sans-serif';
  g.font = font;
  canvas.width = Math.ceil(g.measureText(text).width) + 56; canvas.height = 96;
  g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.shadowColor = 'rgba(0,14,24,.95)'; g.shadowBlur = 16;
  g.fillStyle = tint;
  for (let i = 0; i < 3; i += 1) g.fillText(text, canvas.width / 2, 50);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace; map.minFilter = LinearFilter; map.generateMipmaps = false;
  const sprite = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false }));
  sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
  sprite.renderOrder = 5;
  return sprite;
}

const loader = new TextureLoader();
/** A picture held in a curved, grown frame. */
function createScreen(url, width, ratio, glow, mats) {
  const group = new Group(); const height = width * ratio; const bow = 0.05;
  const plane = new PlaneGeometry(width, height, 20, 1); const p = plane.attributes.position;
  for (let i = 0; i < p.count; i += 1) p.setZ(i, bow * p.getX(i) ** 2);
  const map = loader.load(url); map.colorSpace = SRGBColorSpace; map.anisotropy = 4;
  const face = new Mesh(plane, new MeshBasicMaterial({ map, color: '#b9c4cc', fog: false }));
  const back = new Mesh(plane, mats.rock); back.rotation.y = Math.PI; back.position.z = -0.06; back.scale.z = -1;
  const b = new Builder(); const w = width / 2 + 0.13; const h = height / 2 + 0.13;
  const outline = [];
  for (let i = 0; i <= 56; i += 1) {
    const a = (i / 56) * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a);
    const x = Math.sign(c) * Math.abs(c) ** 0.22 * w; const y = Math.sign(s) * Math.abs(s) ** 0.22 * h;
    outline.push(V(x, y, bow * x * x));
  }
  b.tube(outline, (t, a) => 0.1 + 0.035 * Math.sin(t * 90 + a * 2), 7, C('#4b5a66'), (t, a) => (Math.sin(a * 2 + t * 70) > 0.8 ? lit(glow, 1.3) : lit(glow, 0.05)));
  group.add(face, back, solid(b.build(), mats.stone));
  return group;
}

/* ---------- skills: one plant, twelve crystal fruits ---------- */
export function createGrove(groups, mats) {
  const root = new Group(); root.position.set(GROVE.x, groundHeight(GROVE.x, GROVE.z), GROVE.z);
  const b = new Builder(); const pods = []; const random = rng(77);
  groups.forEach((group, g) => {
    const tone = C(group.color); const x = (g - 1) * 4.7;
    const stem = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return V(x * Math.min(t * 2.3, 1) + Math.sin(t * 8 + g) * 0.5, t * 10.2, -1 + Math.cos(t * 6 + g) * 0.7); });
    b.tube(stem, (t, a) => (0.42 * (1 - t) + 0.07) * (1 + 0.18 * Math.sin(a * 4 + t * 14)) + 0.5 * Math.exp(-t * 14), 10, C('#1c4650'), (t, a) => lit(tone, Math.sin(a * 2 + t * 26) > 0.86 ? 0.9 : 0.04));
    group.items.slice(0, 4).forEach((skill, i) => {
      const at = V(x + (i % 2 ? 1.35 : -1.35), 2.35 + i * 2.15, 0.5 + (i % 2) * 0.4);
      const from = stem[Math.round(((at.y - 0.7) / 10.2) * 12)];
      b.tube([from, from.clone().lerp(at, 0.5).add(V(0, -0.35, 0.2)), at.clone().add(V(0, -0.62, 0))], (t) => 0.11 * (1 - t) + 0.045, 6, C('#1c4650'), (t) => lit(tone, 0.1 + 0.45 * t));

      const pod = new Group(); pod.position.copy(at);
      const cup = new Builder();
      for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * 6.283;
        cup.blade(V(0, -0.62, 0), V(Math.cos(a), 0.95, Math.sin(a)), 0.85, 0.2, { segments: 5, droop: 0.18, fold: 0.5, color: C('#0d4a4c'), tip: tone.clone().lerp(C('#0d4a4c'), 0.45), rib: lit(tone, 0.8), edge: lit(tone, 0.12) });
      }
      const gem = new Builder(); const facets = 5 + ((g * 4 + i) % 4);
      gem.lathe([[0.02, -0.6], [0.27, -0.24], [0.36, 0.1], [0.25, 0.42], [0.02, 0.74]], facets, C('#ffffff'), null, { wobble: (t, a) => 0.86 + 0.24 * Math.abs(Math.sin(a * 1.5 + i)) });
      const material = enhance(new MeshStandardMaterial({ color: tone.clone().lerp(C('#ffffff'), 0.35), emissive: tone, emissiveIntensity: 0.5, roughness: 0.16, metalness: 0.15, flatShading: true }), {});
      const crystal = solid(gem.build(), material, false);
      const label = createLabel(skill.name); label.position.set(0, -1.02, 0.55);
      const hit = new Mesh(new PlaneGeometry(2.4, 2.1), new MeshBasicMaterial({ visible: false })); hit.position.set(0, -0.2, 0.7);
      pod.add(solid(cup.build(), mats.shell, false), crystal, label, hit);
      pod.userData = { name: skill.name, crystal, label, base: label.scale.clone(), turn: random() * 6 };
      pods.push(pod); root.add(pod);
    });
    shine(GROVE.x + x, GROVE.z, tone, 0.9, 5);
  });
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * 6.283;
    b.tube(Array.from({ length: 7 }, (_, k) => { const t = k / 6; return V(Math.cos(a + t * 0.5) * t * 8, 0.55 * (1 - t) ** 2 + 0.06 - t * 0.12, -1 + Math.sin(a + t * 0.5) * t * 8); }), (t) => 0.3 * (1 - t) + 0.05, 7, C('#1c4650'), (t, k) => lit(PALETTE.cyan, Math.sin(k) > 0.9 ? 0.9 : 0.03));
  }
  root.add(solid(b.build(), mats.shell));
  return { root, pods };
}

/* ---------- projects: four floating islands ---------- */
function palm(b, x, z, h, lean) {
  const trunk = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return V(x + lean * t * t, h * t, z + lean * 0.3 * t); });
  b.tube(trunk, (t) => 0.11 - t * 0.05, 7, C('#3d4a52'), (t) => lit(PALETTE.green, Math.sin(t * 40) > 0.8 ? 0.25 : 0));
  for (let i = 0; i < 9; i += 1) { const a = (i / 9) * 6.283; b.blade(trunk[6], V(Math.cos(a), 0.45, Math.sin(a)), 1.5, 0.17, { segments: 6, droop: 0.75, fold: 0.3, color: C('#0d5a48'), tip: C('#45b98a'), rib: lit(PALETTE.green, 0.4) }); }
}

const STRUCTURES = [
  // LearnFlow: a tree of paths, every branch ending in a lit node
  (b) => {
    const node = (at, r, tone) => b.blob(at, r, C('#dff8ff'), lit(tone, 1.5), 1, 9);
    const grow = (from, dir, length, depth) => {
      const to = from.clone().addScaledVector(dir, length);
      b.tube([from, from.clone().lerp(to, 0.5).add(V(0, 0.18, 0)), to], (t) => 0.05 * depth * (1 - t * 0.4), 6, C('#1b4a63'), () => lit(PALETTE.cyan, 0.4));
      node(to, 0.09 + depth * 0.045, depth % 2 ? PALETTE.cyan : PALETTE.violet);
      if (depth > 1) for (const s of [-1, 0, 1]) grow(to, dir.clone().applyAxisAngle(V(0, 0, 1), s * 0.62).applyAxisAngle(V(0, 1, 0), s * 0.9 + depth).normalize(), length * 0.72, depth - 1);
    };
    grow(V(0, 0, 0), V(0, 1, 0), 1.35, 4);
  },
  // Books: slabs of stone leaning into an open volume of luminous pages
  (b) => {
    for (let i = 0; i < 7; i += 1) {
      const w = 1.5 - i * 0.1; const y = i * 0.27; const turn = i * 0.33;
      const ring = [[w * 0.98, y], [w, y + 0.04], [w, y + 0.2], [w * 0.98, y + 0.24], [0.01, y + 0.24]];
      b.lathe(ring, 4, STONE, (t) => (t > 0.2 && t < 0.55 ? lit(PALETTE.turquoise, 0.4) : C('#000')), { wobble: (t, a) => 1 + 0.04 * Math.sin(a * 3 + turn), origin: V(Math.sin(turn) * 0.12, 0, Math.cos(turn) * 0.12) });
    }
    for (let i = 0; i < 15; i += 1) {
      const a = ((i - 7) / 7) * 1.25;
      b.blade(V(0, 1.85, 0), V(Math.sin(a), Math.cos(a) * 0.95, 0.15), 1.9, 0.5, { up: V(0, 0, 1), segments: 6, droop: 0.12, fold: 0.05, color: C('#4f7f8c'), tip: C('#cfe9e4'), rib: lit(PALETTE.turquoise, 0.8), edge: lit(PALETTE.cyan, 0.3) });
    }
  },
  // Recipe Generator: a pitcher plant that never stops simmering
  (b) => {
    b.lathe([[0.3, 0], [0.75, 0.35], [1.15, 1], [1.2, 1.6], [1.5, 2.05], [1.42, 2.1], [1.1, 1.75], [0.9, 1.45], [0.02, 1.35]], 22, (t) => C('#34246b').lerp(C('#9a7be0'), t < 0.6 ? t : 0.4), (t, a) => (t > 0.7 ? lit(PALETTE.lilac, 1.4) : lit(PALETTE.violet, Math.sin(a * 11) > 0.75 ? 0.7 : 0.05)), { wobble: (t, a) => 1 + 0.07 * Math.sin(a * 11) });
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * 6.283;
      b.blade(V(Math.cos(a) * 1.3, 1.95, Math.sin(a) * 1.3), V(Math.cos(a), 0.9, Math.sin(a)), 1.2, 0.3, { segments: 5, droop: 0.7, fold: 0.4, color: C('#3c2a7c'), tip: C('#b79cff'), rib: lit(PALETTE.lilac, 0.6) });
      b.blob(V(Math.cos(a) * 0.45 * (i % 3), 2 + (i % 4) * 0.42, Math.sin(a) * 0.45 * (i % 3)), 0.09 + (i % 3) * 0.05, C('#f1e6ff'), lit(PALETTE.lilac, 1.3), 1, 8);
    }
  },
  // Visit Sri Lanka: the lion rock above palms and a lagoon
  (b) => {
    b.lathe([[2.3, -0.3], [1.75, 0.3], [1.36, 0.75], [1.2, 1.5], [1.28, 2.2], [1.2, 2.75], [1.08, 2.95], [0.6, 3.05], [0.02, 3]], 34, (t) => (t > 0.7 ? C('#5fae7c') : C('#d9a585').lerp(C('#8c6a63'), t)), null, { origin: V(-0.5, 0, -1), wobble: (t, a) => 0.84 + 0.17 * Math.sin(a * 2 + 0.6) + 0.09 * Math.sin(a * 5 + t * 5) + 0.06 * Math.sin(a * 13 + t * 3) });
    b.lathe([[1.7, 0.14], [1.6, 0.17], [0.01, 0.17]], 26, C('#0b6f7a'), (t) => lit(PALETTE.turquoise, t > 0.3 ? 0.35 : 0.9), { origin: V(0.7, 0, 1.6), wobble: (t, a) => 1 + 0.12 * Math.sin(a * 3) });
    palm(b, 2.5, 0.9, 2.3, 0.6); palm(b, -1.7, 1.6, 1.9, -0.6); palm(b, 2, 2.9, 1.7, 0.5); palm(b, -2.4, 0.2, 2.5, -0.3);
  },
];

export function createIslands(projects, mats) {
  const plants = [mushrooms(3), flower(4), broadleaf(5), fern(6), flower(8, PALETTE.turquoise), mushrooms(9, PALETTE.violet)];
  const strand = vine(3.4, PALETTE.turquoise, 5);
  const crown = [];
  const islands = ISLANDS.slice(0, projects.length).map(({ at, radius }, i) => {
    const random = rng(i + 40); const root = new Group(); root.position.set(...at);
    const rock = skyRock({ seed: i * 5 + 3, radius, depth: 9.5, peak: 0.12, rings: 34, sides: 44 });
    root.add(solid(rock.geometry, mats.rock));
    const tone = C(projects[i].color);
    const b = new Builder(); const { art, ratio } = projects[i]; STRUCTURES[art](b);
    const structure = solid(b.build(), art % 2 ? mats.stone : mats.shell); structure.position.y = 0.35; structure.scale.setScalar(1.12); root.add(structure);
    rock.top.forEach((p, k) => {
      if (Math.hypot(p.x, p.z) < 2.7) return;
      const kind = Math.floor(random() * plants.length);
      const plant = new Mesh(plants[kind], mats.plant);
      plant.position.copy(p); plant.rotation.y = random() * 6; plant.scale.setScalar(0.5 + random() * 0.5);
      if (k % 2 === 0) root.add(plant);
    });
    const hang = rock.rim.map((p) => place(p.x * 0.97, p.y + 0.1, p.z * 0.97, 0.6 + random() * 0.9, random() * 6));
    root.add(scatter(strand, mats.vine, hang, { stretch: 400, small: true }));
    for (const a of [1.2 + i, 3.9 + i * 0.7]) {
      const fall = createFall(1.1, 15 + random() * 6, 1.1); const e = rock.edge(a) * 0.96;
      fall.position.set(Math.cos(a) * e, -0.1, Math.sin(a) * e); fall.rotation.y = Math.PI / 2 - a; root.add(fall);
    }
    const screen = createScreen(projects[i].image, 6.6, ratio, tone, mats);
    screen.position.set(i % 2 ? -0.6 : 0.6, 6.9, -0.6); root.add(screen);
    root.userData = { structure, screen, spin: 0, push: 0, home: root.position.clone(), hover: 0 };
    crown.push(tone.clone().lerp(C('#dff4ff'), 0.45));
    return root;
  });
  return { islands, tones: crown };
}

/* ---------- journey: three arches ---------- */
export function createLandmarks(colors, mats) {
  const group = new Group(); const gems = [];
  LANDMARKS.slice(0, colors.length).forEach(([x, z], i) => {
    const y = groundHeight(x, z); const tone = C(colors[i]);
    const gate = solid(arch(i * 4 + 2, 4.6 + i * 0.3, 8.6 - i * 0.6, 1.05), mats.rock); gate.position.set(x, y, z); gate.rotation.y = i % 2 ? -0.35 : 0.35; group.add(gate);
    const b = new Builder();
    b.lathe([[0.02, -1.05], [0.42, -0.35], [0.5, 0.15], [0.02, 1.2]], 6 + i, C('#ffffff'), () => lit(tone, 0.55));
    for (let k = 0; k < 5; k += 1) b.lathe([[0.01, -0.3], [0.1, 0], [0.01, 0.34]], 5, C('#ffffff'), () => lit(tone, 0.8), { origin: V(Math.cos(k * 1.256) * 1.1, Math.sin(k * 2.3) * 0.5, Math.sin(k * 1.256) * 1.1) });
    const gem = solid(b.build(), mats.crystal, false); gem.position.set(x, y + 3.9, z); gem.userData.y = y + 3.9; gems.push(gem); group.add(gem);
    const strands = Array.from({ length: 12 }, (_, k) => { const a = Math.PI * (0.18 + (k / 11) * 0.64); return place(x - Math.cos(a) * 4.4, y + Math.sin(a) * 8 - 1.9, z + Math.sin(k * 5) * 0.4, 0.45 + (k % 3) * 0.2, k); });
    group.add(scatter(vine(3.4, tone.clone().lerp(PALETTE.cyan, 0.3), 5), mats.vine, strands, { stretch: 400, small: true }));
    shine(x, z, tone, 1.2, 5);
  });
  return { group, gems };
}

/* ---------- certificates: five artifacts on a turning dais ---------- */
const ARTIFACTS = [
  // Aviatrix, multicloud networks: an armillary of linked rings
  (mats) => {
    const g = new Group(); const rings = [];
    [[1.05, PALETTE.cyan], [0.8, PALETTE.violet], [0.56, PALETTE.turquoise]].forEach(([r, tone], i) => {
      const b = new Builder();
      b.tube(Array.from({ length: 49 }, (_, k) => { const a = (k / 48) * 6.2832; return V(Math.cos(a) * r, Math.sin(a) * r, 0); }), (t, a) => 0.075 + 0.02 * Math.sign(Math.sin(t * 6.283 * 14)) * Math.cos(a), 8, STONE, (t, a) => (Math.cos(a) < -0.6 && Math.sin(t * 6.283 * 14) > 0 ? lit(tone, 1.7) : C('#000')));
      const ring = solid(b.build(), mats.stone); ring.rotation.set(i * 1.1, i * 0.8, 0); rings.push(ring); g.add(ring);
    });
    const core = new Builder(); core.blob(V(0, 0, 0), 0.24, C('#e8fbff'), lit(PALETTE.cyan, 1.8), 1, 12); g.add(solid(core.build(), mats.shell, false));
    return { g, animate: (t) => rings.forEach((r, i) => { r.rotation.x = t * (0.35 + i * 0.2) + i; r.rotation.y = t * (0.25 - i * 0.18) + i * 0.8; }) };
  },
  // Linux: a standing tablet cut with glowing script
  (mats) => {
    const g = new Group(); const b = new Builder(); const random = rng(12);
    b.lathe([[0.9, -1.15], [0.95, -0.9], [0.9, 0.5], [0.74, 1.02], [0.4, 1.3], [0.01, 1.36]], 28, STONE, null, { wobble: (t, a) => { const c = Math.abs(Math.cos(a)); const s = Math.abs(Math.sin(a)); return 0.92 / (c ** 6 + (s / 0.24) ** 6) ** (1 / 6); } });
    for (let row = 0; row < 6; row += 1) {
      for (let c = 0; c < 4; c += 1) {
        const x = -0.48 + c * 0.32; const y = 0.75 - row * 0.29; const pts = [V(x, y, 0.235)];
        for (let k = 0; k < 3; k += 1) pts.push(V(x + (Math.floor(random() * 3) - 1) * 0.085, y - (k + 1) * 0.055, 0.235));
        b.tube(pts, () => 0.016, 4, C('#cffcff'), () => lit(PALETTE.turquoise, 1.9));
      }
    }
    g.add(solid(b.build(), mats.stone));
    const chips = new Group();
    for (let i = 0; i < 6; i += 1) { const chip = solid(boulder(i + 30), mats.rock); chip.scale.setScalar(0.09 + (i % 3) * 0.04); chip.position.set(Math.cos(i * 1.05) * 1.35, Math.sin(i * 2) * 0.8, Math.sin(i * 1.05) * 0.9); chips.add(chip); }
    g.add(chips);
    return { g, animate: (t) => { chips.rotation.y = t * 0.22; } };
  },
  // Docker: containers of crystal, drifting apart and back
  (mats) => {
    const g = new Group(); const cells = [];
    const cube = (tone) => {
      const b = new Builder(); const s = 0.29;
      b.lathe([[0.01, -s], [s * 1.38, -s], [s * 1.41, -s * 0.94], [s * 1.41, s * 0.94], [s * 1.38, s], [0.01, s]], 4, tone.clone().lerp(C('#1c3f6b'), 0.4), (t) => lit(tone, t > 0.3 && t < 0.7 ? 0.12 : 0.6));
      return b.build();
    };
    const kinds = [cube(PALETTE.blue), cube(PALETTE.cyan), cube(PALETTE.violet)];
    for (let y = 0; y < 3; y += 1) for (let x = 0; x < 3 - y; x += 1) for (let z = 0; z < 2; z += 1) {
      const cell = solid(kinds[(x + y + z) % 3], mats.crystal); cell.rotation.y = Math.PI / 4;
      const holder = new Group(); holder.add(cell); holder.userData.home = V((x - (2 - y) / 2) * 0.64, (y - 1) * 0.64, (z - 0.5) * 0.64);
      cells.push(holder); g.add(holder);
    }
    return { g, animate: (t, on) => { const open = 1 + (0.1 + on * 0.22) * (0.5 + 0.5 * Math.sin(t * 0.9)); cells.forEach((c) => c.position.copy(c.userData.home).multiplyScalar(open)); } };
  },
  // Agile: a shell that grows one turn at a time
  (mats) => {
    const g = new Group(); const b = new Builder();
    b.tube(Array.from({ length: 96 }, (_, i) => { const t = i / 95; const a = t * 3.1 * 6.283; const r = 0.07 * Math.exp(t * 2.55); return V(Math.cos(a) * r, Math.sin(a) * r, (1 - t) * 0.25); }), (t) => 0.035 * Math.exp(t * 2.5), 14, (t) => C('#4a3690').lerp(C('#7fb7c4'), t), (t, a) => (Math.sin(t * 190) > 0.55 ? lit(PALETTE.lilac, 0.9 * (0.3 + t)) : lit(PALETTE.violet, 0.05 + (Math.cos(a) > 0.92 ? 0.7 : 0))));
    const shell = solid(b.build(), mats.shell); g.add(shell);
    return { g, animate: (t) => { shell.rotation.z = Math.sin(t * 0.3) * 0.35; } };
  },
  // Postman: a burst of crystals with messengers in orbit
  (mats) => {
    const g = new Group(); const b = new Builder();
    for (let i = 0; i < 15; i += 1) {
      const y = 1 - (i / 14) * 1.5; const r = Math.sqrt(Math.max(1 - y * y, 0)); const a = i * 2.4; const d = V(Math.cos(a) * r, y, Math.sin(a) * r); const l = 0.55 + ((i * 7) % 5) * 0.14;
      b.lathe([[0.1, 0], [0.15, l * 0.55], [0.12, l * 0.8], [0.005, l * 1.12]], 6, i % 3 ? C('#3b9fb4') : C('#7a62d8'), (t) => lit(i % 3 ? PALETTE.turquoise : PALETTE.violet, 0.06 + t * t * 0.75), { axis: d, origin: d.clone().multiplyScalar(0.1) });
    }
    g.add(solid(b.build(), mats.crystal));
    const orbit = new Group(); const dart = new Builder(); dart.lathe([[0.001, -0.12], [0.075, -0.05], [0.001, 0.24]], 4, C('#ffffff'), () => lit(PALETTE.cyan, 1.8), { axis: V(1, 0, 0) });
    const dartGeometry = dart.build();
    for (let i = 0; i < 4; i += 1) { const m = solid(dartGeometry, mats.crystal, false); const a = (i / 4) * 6.283; m.position.set(Math.cos(a) * 1.35, Math.sin(a * 2) * 0.25, Math.sin(a) * 1.35); m.rotation.y = -a - Math.PI / 2; orbit.add(m); }
    g.add(orbit);
    return { g, animate: (t) => { orbit.rotation.y = -t * 0.7; } };
  },
];

export function createRuins(certificates, mats) {
  const root = new Group(); root.position.set(RUINS.x, groundHeight(RUINS.x, RUINS.z), RUINS.z);
  const floor = new Builder();
  const rings = []; for (let i = 0; i <= 16; i += 1) { const r = 9.2 * (1 - i / 16); rings.push([Math.max(r, 0.01), i === 0 ? -0.4 : 0.12 + (i % 4 === 0 ? 0.05 : 0)]); }
  floor.lathe(rings, 60, C('#7f8da0'), (t, a) => { const i = Math.round(t * 16); return i % 4 === 0 && i > 0 && i < 16 && Math.sin(a * 15) > -0.3 ? lit(PALETTE.cyan, 0.85) : C('#000'); });
  root.add(solid(floor.build(), mats.stone, false));
  const turntable = new Group(); root.add(turntable);
  const base = new Builder();
  base.lathe([[1.25, 0], [1.2, 0.25], [0.86, 0.4], [0.7, 0.95], [0.86, 1.2], [1, 1.32], [0.9, 1.4], [0.01, 1.36]], 9, C('#8c9aac'), (t) => (t > 0.66 && t < 0.8 ? lit(PALETTE.turquoise, 0.9) : C('#000')), { wobble: (t, a) => 1 + 0.03 * Math.sin(a * 7 + t * 9) });
  const pedestal = base.build();
  const artifacts = certificates.map((certificate, i) => {
    const spot = new Group(); const a = (i / certificates.length) * Math.PI * 2;
    spot.position.set(Math.sin(a) * 5.9, 0.1, Math.cos(a) * 5.9); spot.rotation.y = a;
    spot.add(solid(pedestal, mats.stone));
    const { g, animate } = ARTIFACTS[certificate.art](mats); g.position.y = 2.75;
    const screen = createScreen(certificate.image, 2.9, certificate.ratio, PALETTE.cyan, mats); screen.position.set(0, 5.35, -0.7); screen.rotation.x = 0.08;
    const hit = new Mesh(new SphereGeometry(1.6, 10, 8), new MeshBasicMaterial({ visible: false })); hit.position.y = 2.6;
    spot.add(g, screen, hit); turntable.add(spot);
    spot.userData = { artifact: g, animate, screen, flat: certificate.art === 1, on: 0, spin: 0, push: 0 };
    return spot;
  });
  // leaning monoliths around the dais
  const stones = [];
  for (let i = 0; i < 9; i += 1) { const a = 0.95 + (i / 8) * 4.4; const m = solid(boulder(i + 60), mats.rock); m.position.set(Math.sin(a) * 11.5, 0.8, Math.cos(a) * 11.5); m.scale.set(1, 3 + (i % 3) * 1.3, 0.8); m.rotation.set((i % 3 - 1) * 0.1, a, (i % 2 - 0.5) * 0.18); stones.push(m); }
  root.add(...stones);
  shine(RUINS.x, RUINS.z, PALETTE.cyan, 0.85, 9);
  return { root, turntable, artifacts };
}

/* ---------- contact: the great willow ---------- */
export function createWillow(mats) {
  const root = new Group(); const y = groundHeight(0, -508); root.position.set(0, y - 0.4, -508);
  const tree = growTree({ seed: 21, height: 27, radius: 2.5, limbs: 15, roots: 11, spread: 0.68, sides: 20 });
  root.add(solid(tree.geometry, mats.bark));
  const random = rng(5); const strands = [[], [], []];
  tree.clusters.forEach(({ at, size }) => {
    for (let i = 0; i < 6; i += 1) {
      const a = random() * 6.283; const r = random() * size * 1.1; const top = at.y + size * 0.3;
      const length = Math.min(top - 2.2, 5 + random() * 9 + Math.hypot(at.x, at.z) * 0.25);
      strands[Math.floor(random() * 3)].push(place(at.x + Math.cos(a) * r, top, at.z + Math.sin(a) * r, 1, random() * 6, 0, length / 10));
    }
  });
  [PALETTE.lilac, PALETTE.violet, PALETTE.cyan].forEach((tone, i) => root.add(scatter(vine(10, tone.clone().lerp(PALETTE.white, 0.15), 10, false), mats.vine, strands[i], { stretch: 400 })));
  shine(0, -508, PALETTE.lilac, 1.5, 13);
  return { root, clusters: tree.clusters };
}

/** Shafts of moonlight between the trees. */
export function createShafts(mats, spots) {
  const b = new Builder();
  b.lathe([[0.5, 0], [2.2, -24]], 14, C('#fff'));
  const geometry = b.build(); const group = new Group();
  for (const [x, y, z, s] of spots) { const m = new Mesh(geometry, mats.shaft); m.position.set(x, y, z); m.rotation.z = 0.32; m.rotation.x = 0.12; m.scale.set(s, 1, s); m.layers.set(1); group.add(m); }
  return group;
}
export const shaftOptions = {
  transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  vertex: 'varying float vRim; varying float vDown; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vWp = w.xyz; vDown = -position.y / 24.; vec3 n = normalize(mat3(modelMatrix) * normal); vRim = abs(dot(n, normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragment: 'varying float vRim; varying float vDown; void main(){ float dust = texture2D(uNoise, vWp.xz * .05 + vWp.y * .015 + uTime * .006).r; float a = pow(vRim, 2.2) * smoothstep(0., .12, vDown) * pow(clamp(1. - vDown, 0., 1.), 1.3) * (.35 + dust) * smoothstep(3., 12., distance(vWp, cameraPosition)); gl_FragColor = vec4(vec3(.16,.42,.55) * a * .17, 1.); }',
};
