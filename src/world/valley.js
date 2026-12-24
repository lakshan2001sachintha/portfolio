import {
  AdditiveBlending, BufferGeometry, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, Matrix4,
  Mesh, PlaneGeometry, Points, Quaternion, Vector3,
} from 'three';
import { boulder, broadleaf, fern, flower, grass, growTree, lantern, leafCluster, mushrooms, skyRock, spiral, vine } from './flora';
import { browser, glider, moth, seed as willowSeed, swimmer } from './fauna';
import { chasm, GROVE, groundHeight, LAKE, riverX, RUINS, trailX } from './layout';
import { PALETTE, shader, shine } from './materials';
import { rng } from './random';
import { place, scatter } from './scatter';
import { createFall } from './water';

const HERO_TREE = [23, -27];

export function createGround(mats) {
  const group = new Group(); const width = 140; const across = 100; const chunk = 36;
  for (let z0 = 60; z0 > -620; z0 -= chunk) {
    const g = new PlaneGeometry(width, chunk, across, 26); g.rotateX(-Math.PI / 2); g.translate(0, 0, z0 - chunk / 2);
    const p = g.attributes.position; const n = g.attributes.normal; const e = 0.5; const v = new Vector3();
    for (let i = 0; i < p.count; i += 1) {
      // finer spacing near the trail, coarser on the slopes
      const u = p.getX(i) / (width / 2); const x = Math.sign(u) * Math.abs(u) ** 1.35 * (width / 2); const z = p.getZ(i);
      p.setXYZ(i, x, groundHeight(x, z), z);
      v.set(groundHeight(x - e, z) - groundHeight(x + e, z), 2 * e, groundHeight(x, z - e) - groundHeight(x, z + e)).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeBoundingSphere();
    const mesh = new Mesh(g, mats.ground); mesh.receiveShadow = true; group.add(mesh);
  }
  return group;
}

const nearPlaces = (x, z) => Math.hypot(x - GROVE.x, z - GROVE.z) < 11 || Math.hypot(x - RUINS.x, z - RUINS.z) < 12.5;
const inLake = (x, z) => Math.hypot(x / LAKE.rx, (z - LAKE.z) / LAKE.rz) < 1.03;
const usable = (x, z) => chasm(z) < 0.02 && !inLake(x, z) && Math.abs(x - riverX(z)) > 3.6;

/** Trees, undergrowth and everything that glows. Yields between steps so the page stays responsive. */
export async function plantValley(mats, quality, rest) {
  const group = new Group(); const random = rng(1234);
  const spread = (count, near, far, { from = 46, to = -452, bias = 1.6 } = {}) => {
    const list = []; let guard = count * 12;
    while (list.length < count && guard > 0) {
      guard -= 1;
      const z = from + (to - from) * random(); const side = random() < 0.5 ? -1 : 1;
      const x = trailX(z) + side * (near + (far - near) * random() ** bias);
      if (usable(x, z) && !nearPlaces(x, z)) list.push([x, groundHeight(x, z), z]);
    }
    return list;
  };

  /* great trees */
  const kinds = [
    growTree({ seed: 2, height: 25, radius: 1.35, limbs: 7 }),
    growTree({ seed: 7, height: 31, radius: 1.8, limbs: 8, roots: 8 }),
    growTree({ seed: 13, height: 21, radius: 1.1, limbs: 6, spread: 0.7 }),
  ];
  const elder = growTree({ seed: 31, height: 52, radius: 4.1, limbs: 14, roots: 12, spread: 0.62, sides: 24, stride: 0.5 });
  await rest();
  const crowns = []; const drapes = [];
  const adopt = (tree, matrix, density = 1) => tree.clusters.forEach(({ at, size }, i) => {
    if (i / tree.clusters.length > density) return;
    const p = at.clone().applyMatrix4(matrix); const s = size * new Vector3().setFromMatrixScale(matrix).y;
    crowns.push(place(p.x, p.y, p.z, s, random() * 6, 0, 0.7));
    if (random() < 0.6) drapes.push(place(p.x + random() * s * 0.6, p.y - s * 0.2, p.z + random() * s * 0.6, 0.7 + random() * 0.7, random() * 6));
  });
  const homes = [[], [], []]; const taken = [];
  let tries = 0;
  while (taken.length < quality.trees && tries < 6000) {
    tries += 1;
    const z = 20 - random() * 468; const side = random() < 0.5 ? -1 : 1;
    const x = trailX(z) + side * (12.5 + random() ** 1.25 * 44);
    const open = z > -62 ? (side < 0 ? 58 : 27) : z < -340 ? 15 : 12.5;
    if (Math.abs(x - trailX(z)) < open || !usable(x, z) || nearPlaces(x, z) || Math.hypot(x - HERO_TREE[0], z - HERO_TREE[1]) < 17) continue;
    if (taken.some(([a, b]) => Math.hypot(a - x, b - z) < 6.4)) continue;
    taken.push([x, z]);
    const m = place(x, groundHeight(x, z) - 0.3, z, (z > -105 && side < 0 ? 0.68 : 0.8) + random() * (z > -105 && side < 0 ? 0.2 : 0.65), random() * 6, (random() - 0.5) * 0.09);
    const k = Math.floor(random() * 3); homes[k].push(m); adopt(kinds[k], m, quality.crown);
  }
  // two old ones frame the way into the forest
  for (const [x, z, k] of [[-14, -68, 1], [12.5, -84, 1], [-11.5, -101, 0]]) { const m = place(x, groundHeight(x, z) - 0.3, z, 1.15, k + x); homes[k].push(m); adopt(kinds[k], m); }
  kinds.forEach((tree, i) => group.add(scatter(tree.geometry, mats.bark, homes[i], { cast: true, receive: true, reach: 190 })));
  const elderAt = place(HERO_TREE[0], groundHeight(...HERO_TREE) - 0.6, HERO_TREE[1], 1, 0.6);
  group.add(scatter(elder.geometry, mats.bark, [elderAt], { cast: true, receive: true, reach: 260 }));
  adopt(elder, elderAt);
  elder.clusters.forEach(({ at, size }) => { const p = at.clone().applyMatrix4(elderAt); for (let i = 0; i < 2; i += 1) crowns.push(place(p.x + (random() - 0.5) * size * 2, p.y + (random() - 0.3) * size, p.z + (random() - 0.5) * size * 2, size * 0.75, random() * 6, 0, 0.7)); });
  shine(HERO_TREE[0], HERO_TREE[1], PALETTE.cyan, 0.75, 8);
  await rest();
  group.add(scatter(leafCluster(3, quality.leaves), mats.foliage, crowns, { cast: true, reach: 200, stretch: 28, far: leafCluster(3, 24, 1.28, 1), farFrom: 60 }));
  group.add(scatter(vine(6.5, PALETTE.turquoise, 7), mats.vine, drapes.filter((_, i) => i % 2 === 0), { reach: 95, small: true, far: vine(6.5, PALETTE.turquoise, 5, false) }));
  group.add(scatter(vine(5, PALETTE.violet, 6), mats.vine, drapes.filter((_, i) => i % 2), { reach: 95, small: true, far: vine(5, PALETTE.violet, 4, false) }));
  await rest();

  /* undergrowth */
  const patch = (geometry, material, spots, scale, options, glow, strength = 0.32, radius = 2) => {
    const list = spots.map(([x, y, z]) => {
      if (glow && random() < 0.8) shine(x, z, glow, strength, radius);
      return place(x, y - 0.04, z, scale[0] + random() * (scale[1] - scale[0]), random() * 6);
    });
    const made = scatter(geometry, material, list, { small: true, ...options }); group.add(made); return made;
  };
  const q = quality.plants;
  patch(fern(1), mats.plant, spread(230 * q, 3.2, 26), [0.8, 1.7], { reach: 75 }, PALETTE.turquoise, 0.14);
  patch(broadleaf(2), mats.plant, spread(170 * q, 3.4, 24), [0.7, 1.7], { reach: 80 }, PALETTE.cyan, 0.2);
  patch(mushrooms(3), mats.plant, spread(130 * q, 3, 20), [0.7, 1.9], { reach: 80 }, PALETTE.cyan, 0.5, 2.3);
  patch(mushrooms(5, PALETTE.violet), mats.plant, spread(90 * q, 3, 20), [0.6, 1.7], { reach: 80 }, PALETTE.violet, 0.5, 2.3);
  patch(flower(6), mats.plant, spread(130 * q, 2.8, 17), [0.7, 1.4], { reach: 70 }, PALETTE.violet, 0.3);
  patch(flower(9, PALETTE.cyan), mats.plant, spread(110 * q, 2.8, 17), [0.7, 1.3], { reach: 70 }, PALETTE.cyan, 0.3);
  patch(lantern(4), mats.plant, spread(100 * q, 4, 24), [0.8, 1.6], { reach: 90 }, PALETTE.turquoise, 0.42, 2.6);
  await rest();
  patch(grass(2), mats.plant, spread(1500 * q, 1.9, 22, { bias: 1.3 }), [0.7, 1.7], { reach: 44, stretch: 21 });
  patch(boulder(4), mats.rock, spread(110, 3, 34), [0.4, 1.7], { reach: 120, receive: true, cast: true, small: false });
  // the near bank in the opening view and the lake shore deserve more
  const close = Array.from({ length: Math.round(46 * q) }, () => { const z = 29 - random() * 20; const x = trailX(z) + (random() < 0.6 ? -1 : 1) * (2.6 + random() * 9); return [x, groundHeight(x, z), z]; }).filter(([x, , z]) => usable(x, z));
  patch(flower(12, PALETTE.lilac), mats.plant, close.slice(0, 14), [0.8, 1.4], {}, PALETTE.violet, 0.4);
  patch(broadleaf(8), mats.plant, close.slice(14, 28), [0.8, 1.5], {}, PALETTE.turquoise, 0.3);
  patch(mushrooms(8), mats.plant, close.slice(28), [0.8, 1.6], {}, PALETTE.cyan, 0.5);
  const shore = []; for (let i = 0; i < 70; i += 1) { const x = (random() - 0.5) * 60; const z = -458 - random() * 12; const y = groundHeight(x, z); if (y > LAKE.level + 0.1 && Math.abs(x) > 3) shore.push([x, y, z]); }
  patch(lantern(7, PALETTE.lilac), mats.plant, shore.filter((_, i) => i % 3 === 0), [0.8, 1.5], {}, PALETTE.lilac, 0.6, 3);
  patch(flower(14, PALETTE.cyan), mats.plant, shore.filter((_, i) => i % 3 === 1), [0.9, 1.6], {}, PALETTE.cyan, 0.4);
  patch(fern(4), mats.plant, shore.filter((_, i) => i % 3 === 2), [0.9, 1.6], {}, PALETTE.turquoise, 0.2);
  const isle = Array.from({ length: 44 }, () => { const a = random() * 6.283; const r = 4 + random() * 7; const x = Math.cos(a) * r; const z = -508 + Math.sin(a) * r; return [x, groundHeight(x, z), z]; }).filter(([, y]) => y > LAKE.level);
  patch(flower(15, PALETTE.lilac), mats.plant, isle.slice(0, 22), [1, 1.9], {}, PALETTE.lilac, 0.4); patch(mushrooms(16), mats.plant, isle.slice(22), [1, 2.1], {}, PALETTE.cyan, 0.5);
  await rest();

  /* spirals that shut when touched, in small colonies beside the trail */
  const spirals = [];
  for (const z of [25, 13, -4, -58, -66, -92, -107, -352, -372, -394, -422, -446]) {
    const side = random() < 0.5 ? -1 : 1;
    for (let i = 0; i < 5; i += 1) { const zz = z - random() * 4; const x = trailX(zz) + side * (4.6 + random() * 4); if (usable(x, zz) && !nearPlaces(x, zz)) spirals.push([x, groundHeight(x, zz), zz, 0.5 + random() * 0.5]); }
  }
  const coil = new InstancedMesh(spiral(), mats.spiral, spirals.length);
  const shut = new InstancedBufferAttribute(new Float32Array(spirals.length), 1).setUsage(DynamicDrawUsage);
  coil.geometry.setAttribute('shut', shut);
  spirals.forEach(([x, y, z, s], i) => { coil.setMatrixAt(i, place(x, y, z, s, random() * 6)); shine(x, z, PALETTE.violet, 0.42, 2); });
  coil.frustumCulled = false; coil.layers.set(1); group.add(coil);

  /* the lit trail */
  const slab = boulder(9); const steps = [];
  for (let z = 32; z > -452; z -= 1.75) {
    if (chasm(z) > 0.02 || nearPlaces(trailX(z), z)) continue;
    const x = trailX(z) + Math.sin(z * 1.3) * 0.5; const m = place(x, groundHeight(x, z) + 0.02, z, 0.55 + random() * 0.25, random() * 6, 0, 0.22); steps.push(m);
    shine(x, z, PALETTE.cyan, z < -340 ? 0.42 : 0.2, 1.5);
  }
  group.add(scatter(slab, mats.rock, steps, { receive: true, reach: 110 }));
  return { group, spirals, shut, elder };
}

/** Mountains that hang in the sky, with jungle, vines and falls. */
export function createSkyMountains(mats) {
  const group = new Group(); const random = rng(88); const floaters = [];
  const shapes = [
    skyRock({ seed: 1, radius: 24, depth: 46, peak: 0.55, rings: 58, sides: 76 }),
    skyRock({ seed: 5, radius: 17, depth: 38, peak: 0.7, rings: 52, sides: 64 }),
    skyRock({ seed: 11, radius: 11, depth: 27, peak: 0.6, rings: 44, sides: 52 }),
  ];
  const leaf = leafCluster(6, 22, 1.3, 1); const cord = vine(15, PALETTE.turquoise, 6);
  const spots = [
    // seen from the valley
    [-50, 64, -118, 0], [-14, 92, -175, 1], [-92, 74, -150, 1], [-30, 60, -84, 2], [70, 70, -245, 1], [22, 96, -290, 0], [46, 98, -340, 1], [-60, 104, -300, 0],
    // drifting beside the project islands
    [-46, 14, -205, 2], [44, 24, -232, 1], [-50, 26, -266, 1], [46, 8, -300, 2], [-40, -8, -318, 2], [66, 40, -350, 1],
    // beyond the lake
    [-72, 58, -640, 0], [62, 72, -670, 0], [6, 84, -720, 1], [-26, 52, -610, 2], [98, 54, -620, 1],
  ];
  spots.forEach(([x, y, z, k], i) => {
    const shape = shapes[k]; const holder = new Group(); holder.position.set(x, y, z); holder.rotation.y = i * 1.9;
    const mesh = new Mesh(shape.geometry, mats.rock); mesh.castShadow = false; holder.add(mesh);
    const trees = shape.top.filter((_, n) => n % (k ? 2 : 3) === 0).map((p) => place(p.x, p.y + 0.5, p.z, 1.7 + random() * 2.2, random() * 6, 0, 0.75));
    holder.add(scatter(leaf, mats.foliage, trees, { stretch: 900, reach: 900 }));
    const cords = shape.rim.map((p) => place(p.x * 0.98, p.y, p.z * 0.98, 1, random() * 6, 0, 0.5 + random() * 0.9));
    holder.add(scatter(cord, mats.vine, cords, { stretch: 900, reach: 170, small: true }));
    for (let f = 0; f < (k === 2 ? 1 : 2); f += 1) {
      const a = Math.PI / 2 - holder.rotation.y + (f - 0.4) * 0.9; const e = shape.edge(a) * 0.97;
      const fall = createFall(k === 0 ? 3 : 2, 44 - k * 8, 3); fall.position.set(Math.cos(a) * e, 0, Math.sin(a) * e); fall.rotation.y = Math.PI / 2 - a; holder.add(fall);
    }
    holder.userData.y = y; floaters.push(holder); group.add(holder);
  });
  return { group, floaters };
}

/* ---------- things that move by themselves ---------- */
const m4 = new Matrix4(); const quat = new Quaternion(); const at = new Vector3(); const next = new Vector3(); const size = new Vector3(); const dir = new Vector3();
const FORWARD = new Vector3(0, 0, 1); const turn = new Quaternion(); const look = new Matrix4(); const ZERO = new Vector3(); const UP = new Vector3(0, 1, 0);

function flock(geometry, material, count, path, scale, { glow = true, small = true } = {}) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; if (small) mesh.layers.set(1);
  mesh.userData.glow = glow;
  return {
    mesh,
    update(t, camera) {
      for (let i = 0; i < count; i += 1) {
        path(i, t, at, camera); path(i, t + 0.12, next, camera);
        dir.subVectors(next, at);
        if (dir.lengthSq() > 1e-8) { look.lookAt(dir, ZERO, UP); quat.setFromRotationMatrix(look); } else quat.identity();
        const s = scale(i); m4.compose(at, quat, size.set(s, s, s)); mesh.setMatrixAt(i, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createWildlife(mats, quality) {
  const r = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const wrapZ = (z, camera, span) => camera.position.z - 6 - ((((camera.position.z - 6 - z) % span) + span) % span);

  // gliders circle high in the distance, following the traveller down the valley
  const gliders = flock(glider(), mats.glider, 11, (i, t, p, camera) => {
    const a = t * (0.055 + r(i, 1) * 0.035) * (i % 2 ? 1 : -1) + r(i, 2) * 6.283; const wide = 26 + r(i, 3) * 48;
    p.set(Math.cos(a) * wide + (r(i, 4) - 0.5) * 44, Math.max(camera.position.y, 4) + 24 + r(i, 5) * 34 + Math.sin(t * 0.23 + i) * 4, camera.position.z - 85 - r(i, 6) * 55 + Math.sin(a) * wide * 0.6);
  }, (i) => 0.95 + r(i, 7) * 0.9, { small: false });

  const moths = flock(moth(), mats.moth, quality.moths, (i, t, p, camera) => {
    const z = wrapZ(-r(i, 1) * 60, camera, 46); const x = trailX(z) + (r(i, 2) - 0.5) * 19;
    p.set(x + Math.sin(t * 0.7 + i * 2) * 1.5 + Math.sin(t * 1.9 + i) * 0.35, Math.max(groundHeight(x, z), camera.position.y - 7) + 1 + r(i, 3) * 3.2 + Math.sin(t * 1.3 + i) * 0.4, z + Math.cos(t * 0.6 + i * 3) * 1.5);
  }, (i) => 0.75 + r(i, 4) * 0.8);

  const swimmers = flock(swimmer(), mats.swimmer, 14, (i, t, p) => {
    const a = (t * (0.05 + r(i, 1) * 0.06) + r(i, 2) * 6.283) * (i % 2 ? 1 : -1); const wide = 5 + r(i, 3) * 11;
    p.set((r(i, 4) - 0.5) * 26 + Math.cos(a) * wide, LAKE.level + 0.03 + Math.sin(t * 0.5 + i) * 0.13, -478 + (r(i, 5) - 0.5) * 11 + Math.sin(a) * wide * 0.5);
  }, (i) => 0.6 + r(i, 6) * 0.7);

  // browsers graze, pause, then trot to the next plant
  const herd = [[-6, -58], [-5, -68], [7, -96], [-7.5, -104], [6.5, -366], [-7, -388], [-7, 12], [-8, 6]];
  const browsers = flock(browser(), mats.shell, herd.length, (i, t, p) => {
    const beat = t * 0.13 + r(i, 1) * 9; const leg = Math.floor(beat); const k = Math.min(Math.max((beat - leg) * 2.6 - 0.8, 0), 1); const ease = k * k * (3 - 2 * k);
    const spot = (n) => [herd[i][0] + (r(i + n * 3, 2) - 0.5) * 6, herd[i][1] + (r(i + n * 3, 3) - 0.5) * 7]; const [ax, az] = spot(leg); const [bx, bz] = spot(leg + 1);
    // face the way they are heading even while grazing
    const x = ax + (bx - ax) * ease + (bx - ax) * 0.0006 * t; const z = az + (bz - az) * ease + (bz - az) * 0.0006 * t;
    p.set(trailX(herd[i][1]) + x, groundHeight(trailX(herd[i][1]) + x, z) + Math.abs(Math.sin(t * 7 + i)) * 0.09 * Math.sin(k * Math.PI), z);
  }, (i) => 0.95 + r(i, 4) * 0.5);

  // willow seeds drift on the air and gather around a resting pointer
  const seeds = []; const count = quality.seeds; const mesh = new InstancedMesh(willowSeed(), mats.seed, count); mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.layers.set(1);
  for (let i = 0; i < count; i += 1) seeds.push({ pull: new Vector3() });
  const drift = {
    mesh,
    update(t, camera, lure) {
      seeds.forEach((s, i) => {
        const z = wrapZ(-r(i, 1) * 40 - t * 0.12, camera, 30);
        at.set(camera.position.x + (r(i, 2) - 0.5) * 24 + Math.sin(t * 0.21 + i * 1.7) * 1.8, camera.position.y - 2 + r(i, 3) * 7 + Math.sin(t * 0.33 + i) * 0.9, z);
        if (lure) { next.subVectors(lure, at).add(s.pull.clone().negate()); const d = next.length(); if (d < 5.5 && d > 0.9) s.pull.addScaledVector(next, 0.012); }
        s.pull.multiplyScalar(0.985); at.add(s.pull);
        quat.setFromAxisAngle(FORWARD, Math.sin(t * 0.4 + i) * 0.35); quat.multiply(turn.setFromAxisAngle(UP, t * 0.15 + i));
        const k = 0.4 + r(i, 5) * 0.38; m4.compose(at, quat, size.set(k, k, k)); mesh.setMatrixAt(i, m4);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
  const group = new Group(); const all = [gliders, moths, swimmers, browsers]; group.add(...all.map((f) => f.mesh), mesh);
  return { group, update(t, camera, lure) { all.forEach((f) => f.update(t, camera)); drift.update(t, camera, lure); } };
}

/** Air full of spores, wrapped around the camera so it never runs out. */
export function createSpores(count) {
  const position = new Float32Array(count * 3); const kind = new Float32Array(count); const random = rng(3);
  for (let i = 0; i < count; i += 1) { position.set([random(), random(), random()], i * 3); kind[i] = random(); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(position, 3)); g.setAttribute('kind', new Float32BufferAttribute(kind, 1));
  const material = shader({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uPixels: { value: 900 } },
    vertex: `attribute float kind; uniform float uPixels; varying float vKind; varying float vFade;
    void main(){
      vec3 box = vec3(44., 18., 44.);
      vec3 p = position * box + vec3(sin(uTime * .21 + kind * 40.) * 1.6, uTime * (.09 + kind * .16), cos(uTime * .17 + kind * 60.) * 1.6);
      vec3 centre = cameraPosition + vec3(0., 1., -17.);
      p = mod(p - centre + box * .5, box) - box * .5 + centre;
      vWp = p; vUv = vec2(0.); vKind = kind;
      vec4 mv = viewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * mv;
      float d = -mv.z;
      gl_PointSize = min((.028 + .05 * fract(kind * 7.3)) * uPixels / max(d, .3), 15.);
      vFade = smoothstep(.8, 3., d) * smoothstep(24., 12., d) * (.35 + .65 * pow(.5 + .5 * sin(uTime * (.5 + kind) + kind * 80.), 2.));
    }`,
    fragment: `varying float vKind; varying float vFade; void main(){
      float d = length(gl_PointCoord - .5) * 2.; float a = (exp(-d * d * 9.) + .16 * exp(-d * d * 2.5)) * smoothstep(1., .7, d);
      vec3 c = vKind < .55 ? vec3(.18,.8,1.) : (vKind < .85 ? vec3(.2,1.,.75) : vec3(.62,.42,1.));
      gl_FragColor = vec4(c * a * vFade * 1.5, 1.); }`,
  });
  const points = new Points(g, material); points.frustumCulled = false; points.layers.set(1);
  return points;
}

