import {
  BufferGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, Quaternion, Vector3,
} from 'three';
import { shader } from './materials';

const TAU = Math.PI * 2;
const THREAD = 0; const INNER = 1; const STALK = 2; const HEART = 3; const HALO = 4;
const chance = (i, k) => MathUtils.euclideanModulo(Math.sin(i * 73.1 + k * 41.9) * 43758.5453, 1);

/** position = (along, angle, across); the shader bends it for each moment of a stroke. */
function anatomy(threads, steps) {
  const position = []; const part = []; const vary = []; const index = [];
  const sheet = (kind, rows, columns, v, at) => {
    const start = part.length;
    for (let i = 0; i <= rows; i += 1) for (let k = 0; k <= columns; k += 1) {
      position.push(...at(i / rows, k / columns)); part.push(kind); vary.push(v);
      if (i < rows && k < columns) { const a = start + i * (columns + 1) + k; index.push(a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1); }
    }
  };
  sheet(HALO, 1, 1, 0, (s, k) => [s * 2 - 1, 0, k * 2 - 1]);
  for (let i = 0; i < threads; i += 1) sheet(THREAD, steps, 1, chance(i, 1), (s, k) => [s, ((i + chance(i, 2) * 0.5) / threads) * TAU, k * 2 - 1]);
  for (let i = 0; i < 9; i += 1) sheet(INNER, 8, 1, chance(i, 3), (s, k) => [s, (i / 9) * TAU + 0.2, k * 2 - 1]);
  sheet(STALK, 4, 1, 0, (s, k) => [s, 0, k * 2 - 1]);
  sheet(HEART, 9, 10, 0, (s, k) => [s, k * TAU, 0]);
  const g = new BufferGeometry(); g.setIndex(index);
  g.setAttribute('position', new Float32BufferAttribute(position, 3)); g.setAttribute('part', new Float32BufferAttribute(part, 1)); g.setAttribute('vary', new Float32BufferAttribute(vary, 1));
  return g;
}

const vertex = `
attribute float part; attribute float vary;
attribute vec4 pulse; // where in the stroke, how settled, own phase
attribute vec3 sweep; // the way it is drifting; the threads trail behind
varying float vPart; varying float vAlong; varying float vAcross; varying float vClear; varying float vSettled;
// drawn in gently, let go slowly
float squeeze(float p){ return smoothstep(0., .3, p) * (1. - smoothstep(.3, .95, p)); }
vec3 thread(float s, float a){
  bool inner = part > .5;
  // the stroke runs from the crown to the tips, so the tips follow late and curl
  float c = squeeze(fract(pulse.x - s * .26 - vary * .04)) * (1. - pulse.y * .8);
  float rise = mix(.5, .1, c) + pulse.y * .25; float bend = mix(2.45, 3.25, c) - pulse.y * .35;
  float size = (inner ? .3 : 1.04) * (.8 + .3 * vary);
  float r = size / bend * (cos(rise) - cos(rise + bend * s)) * mix(1., .56, c);
  float y = size / bend * (sin(rise + bend * s) - sin(rise)) - c * .17 * s * s;
  r += .022 * s * sin(s * 5. - uTime * .9 + vary * 40. + pulse.z);
  a += .1 * s * sin(uTime * .5 + vary * 20. + pulse.z);
  return vec3(cos(a) * r, (inner ? -.05 : .17) + y, sin(a) * r);
}
void main(){
  float s = position.x, a = position.y, k = position.z; vUv = vec2(0.); vPart = part; vAlong = s; vAcross = k; vSettled = pulse.y;
  mat4 place = modelMatrix * instanceMatrix; float size = length(place[0].xyz); vec3 q; vec3 widen = vec3(0.); float trail = 0.;
  if (part < 1.5) {
    q = thread(s, a); vec3 ahead = thread(s + .03, a) - q; trail = s * s * (part < .5 ? 1. : .3);
    vec3 seen = (viewMatrix * place * vec4(ahead, 0.)).xyz; vec2 side = vec2(-seen.y, seen.x);
    // finer towards the tip, which ends in a small bead
    float wide = (part < .5 ? mix(.0115, .0032, sqrt(s)) : .0045) + .009 * exp(-pow((s - .965) * 38., 2.));
    widen.xy = side / max(length(side), 1e-5) * k * wide * size;
  } else if (part < 2.5) {
    q = vec3(0., mix(-.05, .18, s), 0.); widen.x = k * mix(.017, .011, s) * size;
  } else if (part < 3.5) {
    float r = .052 * pow(max(sin(s * 3.1416), 0.), .65) * mix(.75, 1.15, s) * (1. + .32 * s * cos(a * 5.));
    q = vec3(cos(a) * r, mix(.0, -.21, s), sin(a) * r);
  } else { q = vec3(0., -.08, 0.); widen = vec3(s, k, 0.) * .4 * size; }
  // the heart hangs like a pendulum under the crown
  q.x += .03 * min(q.y - .17, 0.) * sin(uTime * .7 + pulse.z);
  vec4 w = place * vec4(q, 1.); w.xyz -= sweep * trail * size; vWp = w.xyz;
  vec4 mv = viewMatrix * w; float d = -mv.z;
  if (part < 2.5) widen.xy *= max(1., d * .0009 / max(length(widen.xy), 1e-6)); // never thinner than about a pixel
  vClear = smoothstep(.9, 2.6, d) * smoothstep(33., 26., d);
  mv.xyz += widen; gl_Position = projectionMatrix * mv;
}`;

const fragment = `
varying float vPart; varying float vAlong; varying float vAcross; varying float vClear; varying float vSettled;
void main(){
  vec3 pale = vec3(.8, .95, 1.), blue = vec3(.36, .74, 1.); vec3 c; float a;
  if (vPart < 1.5) {
    float tip = exp(-pow((vAlong - .965) * 30., 2.));
    a = mix(.85, .34, smoothstep(0., .9, vAlong)) + tip * .6; a *= vPart > .5 ? .7 : 1.;
    c = mix(pale, blue, smoothstep(.05, .8, vAlong)) * (1.15 + tip * .8);
  } else if (vPart < 2.5) { a = .85; c = pale * 1.35; }
  else if (vPart < 3.5) { a = .95; c = mix(pale, vec3(1.), .5) * 1.9; }
  else { float d = length(vec2(vAlong, vAcross)); a = exp(-d * d * 6.) * smoothstep(1., .6, d) * (.2 + .14 * vSettled); c = blue; }
  a = clamp(a, 0., 1.) * vClear * (1. - haze());
  gl_FragColor = vec4(c * a, vPart > 3.5 ? 0. : a * .6);
}`;

/**
 * Seeds of the great willow. Each stroke draws the threads in and lifts the
 * seed; then it opens and coasts. A resting pointer gathers them around it.
 */
export function createSeeds(quality) {
  const count = quality.seeds; const lean = quality.name === 'lean';
  const geometry = anatomy(lean ? 16 : 22, lean ? 14 : 20);
  const attribute = (name, size) => { const a = new InstancedBufferAttribute(new Float32Array(count * size), size); a.setUsage(DynamicDrawUsage); geometry.setAttribute(name, a); return a; };
  const pulse = attribute('pulse', 4); const sweep = attribute('sweep', 3);
  const mesh = new InstancedMesh(geometry, shader({ vertex, fragment, transparent: true, premultipliedAlpha: true, depthWrite: false, side: DoubleSide }), count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.renderOrder = 490; mesh.layers.set(1);

  const seeds = Array.from({ length: count }, (_, i) => ({
    period: 3 + chance(i, 4) * 1.3, start: chance(i, 5) * 30, turn: chance(i, 6) * TAU, way: i % 2 ? 1 : -1, size: 0.46 + chance(i, 7) * 0.4,
    side: (chance(i, 8) - 0.5) * 24, height: chance(i, 9) * 7 - 2, depth: chance(i, 10) * 36, wish: new Vector3(), pull: new Vector3(), settled: 0,
    perch: new Vector3(Math.cos(i * 2.4), Math.sin(i * 1.7) * 0.7, Math.sin(i * 2.4)).multiplyScalar(0.9 + chance(i, 11) * 0.7),
  }));
  const UP = new Vector3(0, 1, 0); const at = new Vector3(); const ahead = new Vector3(); const lean3 = new Vector3(); const tilt = new Quaternion(); const spin = new Quaternion(); const scale = new Vector3(); const matrix = new Matrix4(); let before = null;

  // strokes move the seed on; between them it glides
  const path = (s, beat, out) => {
    const whole = Math.floor(beat); const p = beat - whole; const u = whole + MathUtils.lerp(p, MathUtils.smootherstep(p, 0.04, 0.85), 0.6);
    const a = s.turn + s.way * u * 0.24;
    return out.set(Math.cos(a) * 1.7 + Math.sin(a * 0.41) * 0.9, Math.sin(a * 0.73 + s.turn) * 0.9 + 0.3 * (MathUtils.smootherstep(p, 0.02, 0.62) - p), Math.sin(a) * 1.3);
  };

  function update(time, camera, lure) {
    const dt = Math.min(Math.max(time - (before ?? time), 0), 0.1); before = time;
    seeds.forEach((s, i) => {
      const beat = time / s.period + s.start;
      path(s, beat, at); path(s, beat + 0.12, ahead).sub(at).multiplyScalar(1 / 0.12);
      // the air is endless: a seed left behind is met again further on
      const z = camera.position.z + 2 - MathUtils.euclideanModulo(camera.position.z + 2 + s.depth + time * 0.1, 36);
      at.x += camera.position.x + s.side; at.y += camera.position.y + s.height; at.z += z;
      let near = 0;
      if (lure) near = 1 - MathUtils.smoothstep(at.distanceTo(lure), 3.5, 7.5);
      if (near) s.wish.copy(lure).add(s.perch).sub(at).multiplyScalar(near); else s.wish.set(0, 0, 0);
      const ease = 1 - Math.exp(-dt * 0.9); lean3.copy(s.pull); s.pull.lerp(s.wish, ease); at.add(s.pull);
      if (dt) ahead.addScaledVector(lean3.sub(s.pull), -0.5 / dt);
      s.settled = MathUtils.damp(s.settled, near > 0.6 && s.pull.distanceTo(s.wish) < 0.5 ? 1 : 0, 0.8, dt);
      ahead.clampLength(0, 1.1); sweep.setXYZ(i, ahead.x * 0.3, ahead.y * 0.22, ahead.z * 0.3);
      lean3.set(ahead.x, 0, ahead.z).multiplyScalar(0.62 * (1 - s.settled * 0.7)); lean3.y = 1;
      tilt.setFromUnitVectors(UP, lean3.normalize()); spin.setFromAxisAngle(UP, s.turn + time * 0.07 * s.way);
      mesh.setMatrixAt(i, matrix.compose(at, tilt.multiply(spin), scale.setScalar(s.size)));
      pulse.setXYZW(i, beat - Math.floor(beat), s.settled, s.turn, 0);
    });
    for (const a of [mesh.instanceMatrix, pulse, sweep]) a.needsUpdate = true;
  }
  return { mesh, update };
}
