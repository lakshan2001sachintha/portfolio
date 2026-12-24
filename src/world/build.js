import { Color, DirectionalLight, FogExp2, Group, HemisphereLight, MathUtils, Mesh, PointLight, Vector3 } from 'three';
import { createMaterials, finishGlow, PALETTE, prepareMaterials, shader, shared, shine } from './materials';
import { createGrove, createIslands, createLandmarks, createRuins, createShafts, createWillow, shaftOptions } from './places';
import { createGround, createSkyMountains, createSpores, createWildlife, plantValley } from './valley';
import { createFall, createLake, createRiver, releaseFalls } from './water';
import { createSky, MOONLIGHT } from './sky';
import { createJellyfish } from './jellyfish';
import { createSeeds } from './seeds';
import { broadleaf, lantern, skyRock } from './flora';
import { cameraAt, GROVE, LAKE, MOODS, riverX, RUINS } from './layout';
import { lotus, pad } from './pads';
import { rng } from './random';
import { place, scatter } from './scatter';

const rest = () => new Promise((resolve) => { setTimeout(resolve, 0); });

export function pickQuality() {
  const small = Math.min(window.innerWidth, window.innerHeight) < 640;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const lean = small || touch || (navigator.hardwareConcurrency ?? 8) < 4;
  return lean
    ? { name: 'lean', trees: 56, crown: 0.75, leaves: 34, plants: 0.45, moths: 12, seeds: 8, spores: 260, shadow: 1024, lake: 256, dpr: 1.35, samples: 0 }
    : { name: 'full', trees: 92, crown: 1, leaves: 50, plants: 1, moths: 30, seeds: 14, spores: 800, shadow: 2048, lake: 512, dpr: 1.75, samples: 4 };
}

/** Assemble the whole valley. */
export async function buildWorld({ renderer, content, quality, cancelled }) {
  prepareMaterials();
  const world = new Group(); const mats = createMaterials(); mats.shaft = shader(shaftOptions);
  const sky = createSky(renderer); world.add(sky.group);
  await rest(); if (cancelled()) return null;

  const valley = await plantValley(mats, quality, rest); if (cancelled()) return null; world.add(valley.group);
  const mountains = createSkyMountains(mats); world.add(mountains.group); await rest();
  const grove = createGrove(content.skills, mats); world.add(grove.root); await rest(); if (cancelled()) return null;
  const { islands, tones } = createIslands(content.projects, mats); world.add(...islands); await rest();
  const landmarks = createLandmarks(content.journey.map((stop) => stop.color), mats); world.add(landmarks.group);
  const ruins = createRuins(content.certificates, mats); world.add(ruins.root); await rest();
  const willow = createWillow(mats); world.add(willow.root);

  // two smaller islets for the older projects
  const islets = [[-10, 15, -346, 21], [10, 13, -349, 27]].map(([x, y, z, seed]) => {
    const g = new Group(); g.position.set(x, y, z); const rock = skyRock({ seed, radius: 3.6, depth: 6.5, peak: 0.2, rings: 26, sides: 34 });
    const m = new Mesh(rock.geometry, mats.rock); m.castShadow = true; g.add(m);
    g.add(scatter(lantern(seed, seed % 2 ? PALETTE.cyan : PALETTE.lilac), mats.plant, rock.top.slice(0, 6).map((p, i) => place(p.x, p.y, p.z, 1, i)), { stretch: 900 }));
    g.add(scatter(broadleaf(seed), mats.plant, rock.top.slice(6, 13).map((p, i) => place(p.x, p.y, p.z, 0.8, i)), { stretch: 900 }));
    const fall = createFall(0.8, 14, 0.9); const a = 1.5; const e = rock.edge(a) * 0.96; fall.position.set(Math.cos(a) * e, 0, Math.sin(a) * e); g.add(fall);
    g.userData.y = y; world.add(g); return g;
  });

  world.add(createRiver(58, -141), createRiver(-343, -456));
  const plunge = createFall(7.5, 60, 9); plunge.position.set(riverX(-141), LAKE.level, -141); plunge.rotation.y = Math.PI; world.add(plunge);
  // glowing stones lead across the water to the willow
  const random = rng(9); const crossing = [];
  for (let z = -462; z > -496; z -= 1.9) { crossing.push(place(Math.sin(z * 0.3) * 1.3, LAKE.level + 0.02, z, 0.85 + random() * 0.4, random() * 6)); shine(Math.sin(z * 0.3) * 1.3, z, PALETTE.lilac, 0.5, 2); }
  world.add(scatter(lotus(), mats.shell, crossing, { stretch: 400 }));
  const pads = Array.from({ length: 60 }, () => { const x = (random() - 0.5) * 56; const z = -464 - random() * 34; return [x, z]; }).filter(([x]) => Math.abs(x) > 4);
  world.add(scatter(pad(), mats.plant, pads.map(([x, z]) => place(x, LAKE.level + 0.03, z, 0.7 + random() * 1.1, random() * 6)), { stretch: 400, small: true }));
  const lake = createLake(quality.lake); world.add(lake);

  world.add(createShafts(mats, [[2, 26, -66, 1.2], [-9, 27, -74, 1], [10, 25, -88, 0.9], [-3, 26, -118, 1.5], [8, 26, -124, 1], [-3, 25, -402, 1], [RUINS.x + 5, 26, RUINS.z - 1, 1.6], [RUINS.x - 7, 25, RUINS.z - 6, 1]]));
  const life = createWildlife(mats, quality); world.add(life.group);
  const jellyfish = createJellyfish(quality); world.add(jellyfish.mesh);
  const seeds = createSeeds(quality); world.add(seeds.mesh);
  const spores = createSpores(quality.spores); world.add(spores);
  await rest(); if (cancelled()) return null;
  finishGlow();
  const ground = createGround(mats); ground.children.forEach((chunk) => { chunk.renderOrder = 40; }); world.add(ground);

  /* light */
  const moon = new DirectionalLight('#a9cdf5', 2); moon.castShadow = true;
  moon.shadow.mapSize.set(quality.shadow, quality.shadow); moon.shadow.bias = -0.0012; moon.shadow.normalBias = 0.12;
  Object.assign(moon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 190 });
  const ambient = new HemisphereLight('#4f86b8', '#0b3b3a', 1);
  const lamp = new PointLight('#2fd6ff', 0, 30, 1.4); const heart = new PointLight('#c79bff', 0, 34, 1.4);
  world.add(moon, moon.target, ambient, lamp, heart);

  const reachable = []; world.traverse((o) => { if (o.userData.reach) reachable.push(o); });
  const eye = new Vector3(); const target = new Vector3(); const centre = new Vector3(); const shadowAt = new Vector3(1e9, 0, 0); const lampAt = new Vector3(); const lampTone = new Color();
  const fogs = MOODS.map(([, mood]) => new Color(mood.fog));
  const fog = new FogExp2('#0b2740', 0.004);
  const tones12 = grove.pods.map((pod) => pod.userData.crystal.material.emissive);

  function mood(t) {
    let i = 0; while (i < MOODS.length - 2 && t > MOODS[i + 1][0]) i += 1;
    const [a, from] = MOODS[i]; const [b, to] = MOODS[i + 1]; const k = MathUtils.smoothstep(t, a, b);
    fog.color.copy(fogs[i]).lerp(fogs[i + 1], k); fog.density = MathUtils.lerp(from.density, to.density, k);
    moon.intensity = MathUtils.lerp(from.moon, to.moon, k); ambient.intensity = MathUtils.lerp(from.sky, to.sky, k);
    shared.uFog.value.set(fog.color.r, fog.color.g, fog.color.b, fog.density); sky.horizon.copy(fog.color);
  }

  function update({ t, time, dt, camera, state, lure, signal, still }) {
    shared.uTime.value = time; shared.uSignal.value = signal;
    mood(t); cameraAt(t, eye, target);
    sky.group.position.copy(camera.position);

    // skip whatever is behind the fog
    for (const o of reachable) { centre.copy(o.boundingSphere.center).applyMatrix4(o.matrixWorld); const d = centre.distanceTo(camera.position); const u = o.userData; o.visible = d - o.boundingSphere.radius < u.reach; o.renderOrder = Math.round(d / 8); /* nearest first, so hidden pixels are never shaded */ if (u.far) o.geometry = d > u.farFrom ? u.far : u.near; }
    grove.root.visible = t < 2.98; lake.visible = t > 10.3; willow.root.visible = t > 9.5; ruins.root.visible = t > 8.6 && t < 11.85; landmarks.group.visible = t > 6.4;
    islands.forEach((g) => { g.visible = t > 1.8 && t < 8.2; }); islets.forEach((g) => { g.visible = t > 4 && t < 8.6; });

    mountains.floaters.forEach((g, i) => { g.position.y = g.userData.y + Math.sin(time * 0.12 + i * 2) * 1.1; });
    islets.forEach((g, i) => { g.position.y = g.userData.y + Math.sin(time * 0.3 + i * 2) * 0.35; g.rotation.y = time * 0.05; });
    islands.forEach((g, i) => {
      const u = g.userData; g.position.y = u.home.y + Math.sin(time * 0.32 + i * 1.7) * 0.4; g.rotation.y = Math.sin(time * 0.11 + i) * 0.09;
      u.push *= 0.95; u.spin += (0.1 + u.hover * 0.35) * dt + u.push; u.structure.rotation.y = u.spin; u.screen.rotation.y = -g.rotation.y * 0.5 + (eye.x - u.home.x) * 0.018;
    });
    if (grove.root.visible) grove.pods.forEach((pod) => {
      const u = pod.userData; const on = u.name === state.skill ? 1 : 0; u.on = MathUtils.damp(u.on ?? 0, on, 6, dt || 1);
      u.turn += dt * (0.25 + u.on * 1.3); u.crystal.rotation.y = u.turn; u.crystal.scale.setScalar(1 + u.on * 0.5); u.crystal.position.y = u.on * 0.12 + Math.sin(time * 0.8 + u.turn) * 0.03;
      u.crystal.material.emissiveIntensity = 0.45 + 0.12 * Math.sin(time * 1.2 + u.turn) + u.on * 1.5; u.label.scale.copy(u.base).multiplyScalar(1 + u.on * 0.22);
    });
    landmarks.gems.forEach((gem, i) => { gem.rotation.y = time * 0.3 + i; gem.position.y = gem.userData.y + Math.sin(time * 0.6 + i) * 0.22; });
    if (ruins.root.visible) {
      const n = ruins.artifacts.length; const goal = (-state.certificate * Math.PI * 2) / n; const now = ruins.turntable.rotation.y;
      const delta = MathUtils.euclideanModulo(goal - now + Math.PI, Math.PI * 2) - Math.PI; ruins.turntable.rotation.y = now + (still ? delta : delta * (1 - Math.exp(-dt * 3)));
      ruins.artifacts.forEach((spot, i) => {
        const u = spot.userData; u.on = MathUtils.damp(u.on, i === state.certificate ? 1 : 0, 4, dt || 1);
        u.push *= 0.95; u.spin += dt * (0.12 + u.on * 0.2) + u.push; u.artifact.rotation.y = u.on > 0.5 && u.flat ? Math.sin(u.spin) * 0.6 : u.spin;
        u.artifact.position.y = 2.65 + u.on * 0.12 + Math.sin(time * 0.7 + i) * 0.07; u.artifact.scale.setScalar(0.85 + u.on * 0.28); u.animate(time, u.on); u.screen.visible = u.on > 0.02 && t > 10.2; u.screen.scale.setScalar(Math.max(u.on, 0.001));
      });
    }
    lake.material.uniforms.time.value = time * 0.22;
    life.update(time, camera); jellyfish.update(time, camera); seeds.update(time, camera, lure);

    // one real lamp follows the place being visited
    if (t < 1.4) { lampAt.set(17, 4, -17); lampTone.copy(PALETTE.cyan); lamp.intensity = 26; } else if (t < 2.5) { lampAt.set(GROVE.x, 5.5, GROVE.z + 4); lampTone.copy(tones12[Math.max(grove.pods.findIndex((p) => p.userData.name === state.skill), 0)]); lamp.intensity = 34; } else if (t < 7) { const i = MathUtils.clamp(Math.round(t) - 3, 0, islands.length - 1); lampAt.copy(islands[i].position).add(centre.set(0, 3.2, 3.4)); lampTone.copy(tones[i]); lamp.intensity = 42; } else if (t < 10.6) { const i = MathUtils.clamp(Math.round(t) - 8, 0, landmarks.gems.length - 1); lampAt.copy(landmarks.gems[i].position); lampTone.set(content.journey[i].color); lamp.intensity = 55; } else { lampAt.set(RUINS.x + 3, 5.2, RUINS.z + 9.5); lampTone.set('#a9d8ff'); lamp.intensity = 13; }
    const ease = still ? 1 : 1 - Math.exp(-dt * 3); lamp.position.lerp(lampAt, lamp.position.distanceTo(lampAt) > 30 ? 1 : ease); lamp.color.lerp(lampTone, ease);
    heart.position.set(0, 6, -499); heart.intensity = t > 10.5 ? 120 + signal * 260 : 0;

    // shadows are redrawn only when the view has really moved
    if (shadowAt.distanceTo(eye) > 7) {
      shadowAt.copy(eye); moon.target.position.set(eye.x, 0, eye.z - 26); moon.position.copy(moon.target.position).addScaledVector(MOONLIGHT, 95); moon.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
    }
  }

  const reaction = { timer: 0, until: 0 };
  function touch(ray, time) {
    // did the pointer brush a spiral? its colony closes with it
    let hit = -1; valley.spirals.forEach(([x, y, z, s], i) => { if (hit < 0 && ray.distanceSqToPoint(centre.set(x, y + 1.6 * s, z)) < (1.05 * s) ** 2) hit = i; });
    if (hit < 0) return false;
    const [hx, , hz] = valley.spirals[hit]; let fresh = false;
    valley.spirals.forEach(([x, , z], i) => { const d = Math.hypot(x - hx, z - hz); if (d < 9) { if (!valley.until?.[i] || valley.until[i] < time) fresh = true; (valley.until ??= {})[i] = time + 2.6 + d * 0.12; (valley.from ??= {})[i] ??= time + d * 0.07; } });
    reaction.until = time + 6; return fresh;
  }
  function settle(time, dt) {
    if (time > reaction.until) return;
    const a = valley.shut.array;
    for (let i = 0; i < a.length; i += 1) { const closed = valley.until?.[i] > time && valley.from[i] <= time; if (!closed && valley.until?.[i] <= time) valley.from[i] = undefined; a[i] = closed ? Math.min(a[i] + dt * 4.5, 1) : Math.max(a[i] - dt * 0.55, 0); }
    valley.shut.needsUpdate = true;
  }

  function dispose() {
    for (const o of reachable) { o.userData.near?.dispose(); o.userData.far?.dispose(); }
    world.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight) o.dispose?.(); });
    Object.values(mats).forEach((m) => m.dispose()); sky.dispose(); releaseFalls(); shared.uGlow.value?.dispose(); shared.uGlow.value = null; shared.uNoise.value?.dispose(); shared.uNoise.value = null;
  }
  return { world, fog, update, touch, settle, dispose, grove, islands, ruins, spores };
}
