import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedMesh, MathUtils, Matrix4, Quaternion, Vector3,
} from 'three';
import { shader } from './materials';

const TAU = Math.PI * 2;
const BELL = 0; const LINING = 1; const RING = 2; const ARM = 3; const TENTACLE = 4;

/**
 * The mesh stores only coordinates on the animal: position = (along, angle,
 * across). The vertex shader turns them into a shape for each moment of a beat.
 */
function anatomy({ rings, sides, tentacles, arms }) {
  const position = []; const part = []; const offset = []; const index = [];
  const sheet = (kind, rows, columns, at) => {
    const start = part.length;
    for (let i = 0; i <= rows; i += 1) {
      for (let k = 0; k <= columns; k += 1) {
        const [along, angle, across, shift = [0, 0, 0]] = at(i / rows, k / columns);
        position.push(along, angle, across); part.push(kind); offset.push(...shift);
        if (i < rows && k < columns) { const a = start + i * (columns + 1) + k; index.push(a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1); }
      }
    }
  };
  // lining first, so the clear outer bell is blended over what is inside it
  sheet(LINING, rings, sides, (t, k) => [Math.max(t, 0.002), k * TAU, 0]);
  for (let q = 0; q < 4; q += 1) {
    const middle = (q + 0.5) * (TAU / 4);
    // four horseshoes, open towards the rim
    sheet(RING, 18, 7, (t, k) => {
      const bend = (t - 0.5) * 5; const thick = 0.034 * Math.sin((0.08 + t * 0.84) * Math.PI) ** 0.4; const round = k * TAU;
      const r = 0.125 + Math.cos(round) * thick; const inward = -Math.cos(bend) * r; const sideways = Math.sin(bend) * r * 1.15;
      return [0.31, middle, t, [Math.cos(middle) * inward - Math.sin(middle) * sideways, Math.sin(round) * thick, Math.sin(middle) * inward + Math.cos(middle) * sideways]];
    });
    sheet(ARM, arms, 6, (t, k) => [t, q * (TAU / 4) + 0.4, k * 2 - 1]);
  }
  for (let i = 0; i < tentacles; i += 1) sheet(TENTACLE, 18, 1, (t, k) => [t, ((i + 0.35 * Math.sin(i * 7.3)) / tentacles) * TAU, k * 2 - 1]);
  sheet(BELL, rings, sides, (t, k) => [Math.max(t, 0.002), k * TAU, 0]);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(position, 3));
  g.setAttribute('part', new Float32BufferAttribute(part, 1));
  g.setAttribute('offset', new Float32BufferAttribute(offset, 3));
  g.setIndex(index);
  return g;
}

const vertex = `
attribute float part; attribute vec3 offset; attribute vec2 beat; attribute vec3 tint; attribute vec3 accent;
varying float vPart; varying float vAlong; varying float vAngle; varying float vAcross; varying float vBeat;
varying vec3 vN; varying vec3 vTint; varying vec3 vAccent;

// quick squeeze, slow elastic release, short rest
float squeeze(float p){ p = fract(p); return smoothstep(0., .3, p) * (1. - smoothstep(.33, .88, p)); }

// The rim answers later than the crown. That delay alone makes the flared
// skirt while closing and the curled-in rim while opening.
vec3 bell(float s, float a, float p){
  float c = squeeze(p - .15 * s * s);
  float w = mix(1.6, 2.06, c);
  float rim = smoothstep(.8, 1., s); float lobe = sqrt(abs(sin(a * 4.)) + .001);
  float r = mix(1.04, .66, c) * sin(s * w) * (1. + .025 * sin(a * 2. + uTime * .5 + beat.y) + rim * .05 * lobe);
  float y = mix(.5, .84, c) * cos(s * w) - rim * .075 * lobe;
  return vec3(cos(a) * r, y, sin(a) * r);
}
vec3 lining(float s, float a, float p){ vec3 q = bell(s, a, p); float k = s * s * s; return q * vec3(mix(.86, 1., k), mix(.72, 1., k), mix(.86, 1., k)); }

vec3 tentacle(float s, float a, float p){
  vec3 root = bell(1., a, p); vec3 late = bell(1., a, p - .1 - .3 * s);
  float c = squeeze(p - .08 - .22 * s); float k = smoothstep(0., .55, s);
  float r = mix(length(root.xz), length(late.xz), k) + .36 * c * sin(min(s * 2.4, 1.) * 1.5708) * (1. - .45 * s) - .34 * s * s * (1. - c);
  float len = 1.25 + .4 * sin(a * 5. + beat.y);
  vec3 q = vec3(cos(a) * r, root.y - len * (s - .55 * c * s * (1. - s) * 1.6), sin(a) * r);
  q.xz += s * s * .2 * vec2(sin(uTime * .7 - s * 3. + a * 2. + beat.y), cos(uTime * .55 - s * 2.6 + a * 3. + beat.y));
  return q;
}
vec3 arm(float s, float a, float p){
  float late = squeeze(p - .1 - .4 * s);
  float r = .09 + .42 * s * s + .07 * late * s;
  vec3 q = vec3(cos(a) * r, .2 - 2.35 * s + .2 * late * s, sin(a) * r);
  q.xz += s * vec2(sin(uTime * .55 - s * 3.6 + a + beat.y), cos(uTime * .43 - s * 3. + a * 2. + beat.y)) * .22 * (.25 + s);
  return q;
}

void main(){
  float s = position.x, a = position.y, k = position.z, p = beat.x;
  vPart = part; vAlong = s; vAngle = a; vAcross = k; vBeat = p; vTint = tint; vAccent = accent; vUv = vec2(0.);
  mat4 place = modelMatrix * instanceMatrix;
  vec3 q; vec3 n = vec3(0., 1., 0.); vec3 widen = vec3(0.);
  if (part < 1.5) {
    bool outer = part < .5;
    float e = .015; float s1 = max(s - e, .001), s2 = s + e;
    q = outer ? bell(s, a, p) : lining(s, a, p);
    vec3 ds = outer ? bell(s2, a, p) - bell(s1, a, p) : lining(s2, a, p) - lining(s1, a, p);
    vec3 da = outer ? bell(s, a + e, p) - bell(s, a - e, p) : lining(s, a + e, p) - lining(s, a - e, p);
    n = cross(da, ds); n = dot(n, n) > 1e-14 && s > .02 ? normalize(n) : vec3(0., 1., 0.);
  } else if (part < 2.5) {
    q = lining(s, a, p) * vec3(1., .9, 1.) + offset; n = normalize(offset + vec3(0., .05, 0.));
  } else if (part < 3.5) {
    // frilled near the mouth, a broad thin veil further down
    q = arm(s, a, p); float turn = a + s * 3.2 + .5 * sin(uTime * .3 + s * 2. + beat.y);
    vec3 side = vec3(cos(turn), 0., sin(turn)), front = vec3(-side.z, 0., side.x);
    float wide = (.05 + .13 * smoothstep(.1, .62, s)) * smoothstep(1., .8, s) * (1. + .12 * sin(s * 46. + a));
    float frill = k * k * sin(s * 62. + k * 1.4 + a * 3.) * .055 * smoothstep(1., .25, s);
    q += side * k * wide + front * (frill + .05 * k * sin(s * 9.)); n = normalize(front + side * frill * 8.);
  } else {
    q = tentacle(s, a, p); vec3 ahead = tentacle(s + .03, a, p) - q;
    vec3 seen = (viewMatrix * place * vec4(ahead, 0.)).xyz; vec2 flat2 = vec2(-seen.y, seen.x);
    widen.xy = flat2 / max(length(flat2), 1e-5) * k * mix(.0085, .003, s) * length(place[0].xyz);
  }
  vec4 w = place * vec4(q, 1.); vWp = w.xyz; vN = mat3(place) * n;
  vec4 mv = viewMatrix * w;
  // never thinner than about a pixel, or the threads would sparkle
  if (part > 3.5) widen.xy *= max(1., -mv.z * .0008 / (mix(.0085, .003, s) * length(place[0].xyz)));
  mv.xyz += widen; gl_Position = projectionMatrix * mv;
}`;

const fragment = `
varying float vPart; varying float vAlong; varying float vAngle; varying float vAcross; varying float vBeat;
varying vec3 vN; varying vec3 vTint; varying vec3 vAccent;
float thread(float x, float width){ float f = fwidth(x); float d = abs(fract(x) - .5); return smoothstep(width + f, width, d) * smoothstep(.55, .2, f); }
void main(){
  float s = vAlong; vec3 pale = mix(vTint, vec3(.82, .93, 1.), .55); vec3 c; float a;
  float edge = 1. - abs(dot(normalize(vN + 1e-5), normalize(cameraPosition - vWp)));
  // a soft light runs from crown to rim with each stroke
  float wave = exp(-pow((s - vBeat * 2.1 + .1) * 4.5, 2.));
  if (vPart < .5) {
    float rim = smoothstep(.955, .995, s);
    a = .1 + .52 * pow(edge, 2.2) + rim * .24 + wave * .06;
    c = mix(vTint * .8, pale, .25 + .75 * pow(edge, 1.6)) * (.8 + wave * .5) + vAccent * rim * .7;
  } else if (vPart < 1.5) {
    float bend = texture2D(uNoise, vec2(vAngle * .6, s * .8)).r - .5;
    float x = vAngle * 7.639 + bend * .5 * s;
    float veins = thread(x, .02) * smoothstep(.28, .45, s) + thread(x * 2. + bend, .03) * smoothstep(.6, .75, s) * .7;
    a = .07 + .16 * pow(edge, 2.) + veins * .26 + wave * .05;
    c = mix(vTint * .7, pale, veins) * (.75 + wave * .8);
  } else if (vPart < 2.5) {
    a = .34 + .45 * pow(edge, 1.5); c = mix(vAccent, vec3(1., .9, .95), .15 + .6 * edge) * (.85 + .25 * squeezeGlow(vBeat));
  } else if (vPart < 3.5) {
    float hem = smoothstep(.62, 1., abs(vAcross));
    a = (.13 + .34 * hem + .16 * edge) * smoothstep(1., .72, s) * smoothstep(0., .05, s);
    c = mix(pale * .8, mix(pale, vAccent, .35), hem);
  } else {
    a = .42 * pow(1. - s, .8); c = mix(mix(pale, vAccent, .3), vTint, s);
  }
  float clear = (1. - haze()) * smoothstep(1.6, 4.5, distance(cameraPosition, vWp));
  a = clamp(a, 0., .9) * clear; c *= 1.05 + uSignal * 1.4;
  gl_FragColor = vec4(c * a, a * .72);
}`.replace('squeezeGlow(vBeat)', '(smoothstep(0., .3, vBeat) * (1. - smoothstep(.33, .88, vBeat)))');

const TINTS = {
  ice: ['#5fb8ff', '#ff9ec4'], lagoon: ['#2fd6e8', '#ffb3a8'], violet: ['#8f7bff', '#ff8fd0'], rose: ['#d58cff', '#ffa6b8'],
};

// where each one lives: x, y, z, size, tint. They wander a few metres around it.
const HOMES = [
  [15, 12.5, 4, 1.5, 'ice'], [6.5, 17, -18, 2, 'violet'], [25, 19, -24, 2.8, 'lagoon'], [10.5, 7.6, 14, 0.75, 'rose'],
  [-5, 7.4, -62, 0.8, 'ice'], [5.5, 9, -72, 1, 'violet'],
  [17, 12, -200, 2, 'violet'], [2, 16, -238, 1.7, 'lagoon'], [-17, 12, -238, 2.2, 'ice'], [6, 17, -250, 1.6, 'rose'],
  [18, 11, -272, 2.1, 'lagoon'], [6, 19, -304, 1.7, 'violet'], [-17, 13, -310, 2.2, 'rose'], [15, 17, -326, 1.9, 'ice'],
  [7, 8, -376, 0.9, 'lagoon'], [-7, 9, -398, 1, 'rose'],
  [-6.8, 6.6, -478, 1.1, 'ice'], [9.5, 9.5, -487, 1.6, 'violet'], [-13, 14, -497, 1.9, 'rose'], [16.5, 16, -503, 2.4, 'lagoon'], [4.6, 4.8, -474, 0.75, 'lagoon'], [-17, 20, -514, 2, 'violet'],
];

const UP = new Vector3(0, 1, 0);
const chance = (i, k) => MathUtils.euclideanModulo(Math.sin(i * 91.7 + k * 47.3) * 43758.5453, 1);

/** Moon jellies that swim through the night air. */
export function createJellyfish(quality) {
  const lean = quality.name === 'lean';
  const homes = HOMES.map(([x, y, z, size, tint], i) => ({
    at: new Vector3(x, y, z), size, tint: TINTS[tint].map((hex) => new Color(hex)),
    period: 2.7 + size * 0.75 + chance(i, 1) * 0.5, start: chance(i, 2) * 40, turn: chance(i, 3) * TAU, way: i % 2 ? 1 : -1,
    position: new Vector3(), beat: 0, distance: 0,
  }));
  const geometry = anatomy(lean ? { rings: 20, sides: 40, tentacles: 36, arms: 40 } : { rings: 30, sides: 64, tentacles: 72, arms: 72 });
  const attribute = (name, size) => { const a = new InstancedBufferAttribute(new Float32Array(homes.length * size), size); a.setUsage(DynamicDrawUsage); geometry.setAttribute(name, a); return a; };
  const beats = attribute('beat', 2); const tints = attribute('tint', 3); const accents = attribute('accent', 3);
  const mesh = new InstancedMesh(geometry, shader({ vertex, fragment, transparent: true, premultipliedAlpha: true, depthWrite: false, side: DoubleSide }), homes.length);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.renderOrder = 500;

  const heading = new Vector3(); const tilt = new Quaternion(); const spin = new Quaternion(); const scale = new Vector3(); const matrix = new Matrix4(); const near = [];
  const along = (home, u, out) => {
    const a = home.turn + home.way * u * 0.16; const wide = 1.1 + home.size * 0.7;
    return out.set(Math.cos(a) * wide, Math.sin(a * 2 + home.turn) * 0.45 * wide + Math.sin(a) * 0.4, Math.sin(a) * wide * 0.8);
  };

  function update(time, camera) {
    near.length = 0;
    for (const home of homes) {
      home.distance = home.at.distanceTo(camera.position);
      if (home.distance > 95 || home.at.z > camera.position.z + 6) continue;
      const beat = time / home.period + home.start; const whole = Math.floor(beat); home.beat = beat - whole;
      // each stroke throws the animal forward, then it coasts
      home.u = whole + MathUtils.lerp(home.beat, MathUtils.smoothstep(home.beat, 0.08, 0.7), 0.7);
      along(home, home.u, home.position).add(home.at); home.distance = home.position.distanceTo(camera.position); near.push(home);
    }
    near.sort((a, b) => b.distance - a.distance); // see-through, so furthest first
    near.forEach((home, i) => {
      along(home, home.u + 0.4, heading).add(home.at).sub(home.position).normalize().multiplyScalar(0.42); heading.y = Math.max(heading.y, 0) + 1;
      tilt.setFromUnitVectors(UP, heading.normalize()); spin.setFromAxisAngle(UP, home.turn + time * 0.05 * home.way);
      mesh.setMatrixAt(i, matrix.compose(home.position, tilt.multiply(spin), scale.setScalar(home.size)));
      beats.setXY(i, home.beat, home.turn); tints.setXYZ(i, ...home.tint[0].toArray()); accents.setXYZ(i, ...home.tint[1].toArray());
    });
    mesh.count = near.length; mesh.visible = near.length > 0;
    for (const a of [mesh.instanceMatrix, beats, tints, accents]) a.needsUpdate = true;
  }
  return { mesh, update };
}
