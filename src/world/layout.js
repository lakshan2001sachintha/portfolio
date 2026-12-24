import { CatmullRomCurve3, Vector3 } from 'three';
import { fbm, noise, smoothstep } from './random';

// The world is a valley running along -z. Everything is placed relative to
// the trail so the camera always has a clear way through.

export const LAKE = { z: -512, rx: 84, rz: 60, level: -1.1 };
export const WORLD = { minX: -70, maxX: 70, minZ: -600, maxZ: 60 };

export const trailX = (z) => Math.sin(z * 0.021) * 6 * smoothstep(40, 0, z) * smoothstep(-452, -425, z);
export const riverX = (z) => trailX(z) + 12.5 + Math.sin(z * 0.05) * 2.5;

/** 1 over the chasm where the project islands float. */
export const chasm = (z) => smoothstep(-139, -156, z) * smoothstep(-344, -330, z);

const lakeDistance = (x, z) => Math.hypot(x / LAKE.rx, (z - LAKE.z) / LAKE.rz);

export function groundHeight(x, z) {
  const side = Math.abs(x - trailX(z));
  const bank = smoothstep(7, 34, side);
  let y = fbm(x * 0.09, z * 0.09, 0, 4) * 1.5 - 0.75;
  y += bank * (3 + fbm(x * 0.03 + 9, z * 0.03, 2, 3) * 13);
  y -= 3 * Math.exp(-(((x - riverX(z)) / 3.4) ** 2)) * smoothstep(-452, -420, z);
  // level ground for the skill grove and the ruins
  y *= smoothstep(8, 14, Math.hypot(x - trailX(-120), z + 120)) * smoothstep(9, 14, Math.hypot(x - trailX(-436), z + 436));
  const lake = lakeDistance(x, z);
  y = y * smoothstep(0.96, 1.3, lake) - 5.5 * smoothstep(1.08, 0.72, lake);
  const islet = Math.hypot(x, z + 508);
  y += 6.6 * smoothstep(15, 3, islet);
  const drop = chasm(z);
  return y - drop * (62 + noise(x * 0.08, z * 0.08) * 20) + drop * smoothstep(40, 64, side) * 46;
}

export const ISLANDS = [
  { at: [7, 6, -186], radius: 6.4 },
  { at: [-8, 9, -222], radius: 6.4 },
  { at: [8, 5, -258], radius: 6.4 },
  { at: [-7, 9, -294], radius: 6.8 },
];
export const LANDMARKS = [[-5.5, -362], [6, -384], [-5.5, -406]];
export const GROVE = new Vector3(trailX(-120), 0, -120);
export const RUINS = new Vector3(trailX(-436), 0, -436);

// One camera stop per place in the page: [position, look-at, subject shift].
// Shift slides the subject towards the side of the screen without text.
const island = (i, dx) => {
  const [x, y, z] = ISLANDS[i].at;
  return [[x + dx, y + 3.4, z + 20], [x, y + 3, z], i % 2 ? 0.23 : -0.23];
};
const landmark = (i) => {
  const [x, z] = LANDMARKS[i];
  return [[trailX(z + 21) * 0.5 - x * 0.2, 4.6, z + 21], [x * 0.75, 4.6, z], 0.2];
};
export const STOPS = {
  hero: [[-3, 5.2, 36], [7, 13.5, -26], 0.1],
  about: [[-2.5, 3.6, -44], [1, 6.4, -72], -0.2],
  skills: [[GROVE.x, 5.4, -98], [GROVE.x, 5.4, -120], 0.24],
  project0: island(0, -5),
  project1: island(1, 5),
  project2: island(2, -5),
  project3: island(3, 5),
  further: [[0, 17, -314], [0, 11, -352], 0],
  journey0: landmark(0),
  journey1: landmark(1),
  journey2: landmark(2),
  certifications: [[RUINS.x, 5.6, -418.5], [RUINS.x, 3.5, -436], 0.22],
  contact: [[0, 4.2, -455], [0, 12, -508], 0.22],
};

const curve = (i) => new CatmullRomCurve3(
  Object.values(STOPS).map((stop) => new Vector3(...stop[i])), false, 'centripetal');
const positions = curve(0);
const targets = curve(1);
const last = Object.keys(STOPS).length - 1;

export function cameraAt(t, position, target) {
  const u = Math.min(Math.max(t / last, 0), 1);
  positions.getPoint(u, position);
  targets.getPoint(u, target);
  const i = Math.min(Math.floor(t), last - 1);
  const shifts = Object.values(STOPS);
  const k = smoothstep(0, 1, t - i);
  return shifts[i][2] * (1 - k) + shifts[i + 1][2] * k;
}

/** Fog, light and sound per stretch of the journey: [stop index, mood]. */
export const MOODS = [
  [0, { fog: '#123a5c', density: 0.0036, moon: 3.6, sky: 1.9 }],
  [1, { fog: '#07222c', density: 0.021, moon: 2.2, sky: 1.25 }],
  [2, { fog: '#081f33', density: 0.02, moon: 1.9, sky: 1.2 }],
  [3, { fog: '#173d63', density: 0.0044, moon: 3.8, sky: 2 }],
  [7, { fog: '#14294c', density: 0.0046, moon: 3.4, sky: 1.7 }],
  [8, { fog: '#0c2238', density: 0.017, moon: 2.4, sky: 1.3 }],
  [11, { fog: '#111f3d', density: 0.02, moon: 2, sky: 1.2 }],
  [12, { fog: '#1a1f4a', density: 0.0042, moon: 2.6, sky: 1.5 }],
];
