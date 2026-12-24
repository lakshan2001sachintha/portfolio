import {
  Color, DataTexture, DataUtils, DoubleSide, HalfFloatType, LinearFilter,
  LinearMipmapLinearFilter, MeshLambertMaterial, MeshStandardMaterial, RedFormat,
  RepeatWrapping, RGBAFormat, ShaderMaterial, Vector4,
} from 'three';
import { groundHeight, WORLD } from './layout';
import { noise } from './random';

/* ---------- Light map for living things ----------
   Thousands of plants glow. Real lights for all of them would be far too slow,
   so each one is splatted into a top-down map of the valley. Every material
   reads that map, which makes bark, rock and ground pick up nearby colour. */
const GW = 140;
const GH = 528;
const glow = new Float32Array(GW * GH * 4);
const toX = (x) => ((x - WORLD.minX) / (WORLD.maxX - WORLD.minX)) * GW;
const toZ = (z) => ((z - WORLD.minZ) / (WORLD.maxZ - WORLD.minZ)) * GH;

export function shine(x, z, color, strength = 1, radius = 3) {
  const cx = toX(x); const cz = toZ(z);
  const rx = (radius * GW) / 140; const rz = (radius * GH) / 660;
  for (let j = Math.max(0, Math.floor(cz - rz * 2)); j <= Math.min(GH - 1, cz + rz * 2); j += 1) {
    for (let i = Math.max(0, Math.floor(cx - rx * 2)); i <= Math.min(GW - 1, cx + rx * 2); i += 1) {
      const w = strength * Math.exp(-(((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cz) / rz) ** 2) * 1.6);
      const o = (j * GW + i) * 4;
      glow[o] += color.r * w; glow[o + 1] += color.g * w; glow[o + 2] += color.b * w;
    }
  }
}

function noiseTexture() {
  const n = 256; const data = new Uint8Array(n * n);
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      let v = 0; let amp = 0.5; let f = 8;
      for (let o = 0; o < 5; o += 1) {
        // wrap each octave so the texture tiles
        const px = (x / n) * f; const py = (y / n) * f;
        const u = px - Math.floor(px); const w = py - Math.floor(py);
        const s = (a, b) => noise(((Math.floor(px) + a) % f) + o * 91, ((Math.floor(py) + b) % f) + o * 37, 0.5);
        const su = u * u * (3 - 2 * u); const sw = w * w * (3 - 2 * w);
        v += amp * ((s(0, 0) * (1 - su) + s(1, 0) * su) * (1 - sw) + (s(0, 1) * (1 - su) + s(1, 1) * su) * sw);
        amp *= 0.55; f *= 2;
      }
      data[y * n + x] = Math.min(255, Math.max(0, (v - 0.22) * 1.75 * 255));
    }
  }
  const texture = new DataTexture(data, n, n, RedFormat);
  texture.wrapS = RepeatWrapping; texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter; texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true; texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export const shared = {
  uTime: { value: 0 },
  uSignal: { value: 0 },
  uNoise: { value: null },
  uGlow: { value: null },
  uGlowRect: { value: new Vector4(WORLD.minX, WORLD.minZ, 1 / (WORLD.maxX - WORLD.minX), 1 / (WORLD.maxZ - WORLD.minZ)) },
  uFog: { value: new Vector4(0, 0, 0, 0.01) }, // rgb, density, for hand-written shaders
};

export function prepareMaterials() {
  glow.fill(0);
  shared.uNoise.value ??= noiseTexture();
}

export function finishGlow() {
  const half = new Uint16Array(glow.length);
  for (let j = 0; j < GH; j += 1) {
    for (let i = 0; i < GW; i += 1) {
      const o = (j * GW + i) * 4;
      for (let c = 0; c < 3; c += 1) half[o + c] = DataUtils.toHalfFloat(Math.min(glow[o + c], 3));
      half[o + 3] = DataUtils.toHalfFloat(groundHeight(
        WORLD.minX + ((i + 0.5) / GW) * (WORLD.maxX - WORLD.minX),
        WORLD.minZ + ((j + 0.5) / GH) * (WORLD.maxZ - WORLD.minZ)));
    }
  }
  const texture = new DataTexture(half, GW, GH, RGBAFormat, HalfFloatType);
  texture.magFilter = LinearFilter; texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  shared.uGlow.value?.dispose();
  shared.uGlow.value = texture;
}

const vertexHead = `
uniform float uTime;
varying vec3 vWp; varying vec3 vWn; varying float vPhase;
#ifdef EMIT
attribute vec3 emit; varying vec3 vEmit;
#endif
#ifdef SPIRAL
attribute float shut; attribute float along;
#endif`;

const fragmentHead = `
uniform float uTime, uSignal; uniform sampler2D uNoise, uGlow; uniform vec4 uGlowRect;
varying vec3 vWp; varying vec3 vWn; varying float vPhase;
#ifdef EMIT
varying vec3 vEmit;
#endif
float tri(vec3 p){
  vec3 w = pow(abs(vWn) + 1e-3, vec3(4.)); w /= w.x + w.y + w.z;
  return texture2D(uNoise, p.zy).r * w.x + texture2D(uNoise, p.xz).r * w.y + texture2D(uNoise, p.xy).r * w.z;
}
vec3 bumped(vec3 n, float h, float k, float face){
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1) * face;
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) * k;
  vec3 m = abs(det) * n - g; float l = dot(m, m);
  return l > 1e-20 ? m * inversesqrt(l) : n;
}`;

// One undefined pixel would be smeared over the whole picture by the bloom.
const SAFE = 'if (!(dot(gl_FragColor.rgb, gl_FragColor.rgb) < 1e4)) gl_FragColor.rgb = vec3(0.);';

const SURFACES = {
  none: ['', ''],
  bark: [`
    float grain = tri(vWp * vec3(.42, .09, .42));
    float fine = tri(vWp * vec3(1.7, .5, 1.7));
    float relief = grain * .75 + fine * .25;
    diffuseColor.rgb *= .35 + relief * 1.25;
    float damp = smoothstep(.42, .7, fine + vWn.y * .45);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02, .13, .09) * (.5 + fine), damp * .75);`, '.55'],
  rock: [`
    float broad = tri(vWp * vec3(.05, .13, .05));
    float fine = tri(vWp * .37);
    float relief = broad * .6 + fine * .4;
    diffuseColor.rgb *= .3 + relief * 1.35;
    float cover = smoothstep(.5, .78, vWn.y * .8 + fine * .5);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.012, .075, .055), vec3(.05, .22, .12), fine), cover);`, '.75'],
  ground: [`
    float broad = tri(vWp * .045);
    float fine = tri(vWp * .33);
    float relief = broad * .4 + fine * .6;
    vec3 moss = mix(vec3(.008, .05, .04), vec3(.04, .17, .09), fine);
    vec3 soil = mix(vec3(.02, .022, .03), vec3(.09, .085, .09), fine);
    diffuseColor.rgb = mix(moss, soil, smoothstep(.5, .68, broad + (1. - vWn.y) * .7));`, '.5'],
  stone: [`
    float fine = tri(vWp * .9);
    float relief = fine * .6 + tri(vWp * .22) * .4;
    diffuseColor.rgb *= .45 + relief * 1.05;`, '.16'],
};

/**
 * Teaches a stock Three.js material to sway, to glow per vertex, to show
 * procedural surface detail and to be lit by the glow map.
 */
export function enhance(material, { surface = 'none', emit = false, sway = 0, veins = 0, spiral = false, leaf = false, strands = false, receive = 1, motion = '' } = {}) {
  const [detail, bump] = SURFACES[surface];
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    const defines = `${emit ? '#define EMIT\n' : ''}${spiral ? '#define SPIRAL\n' : ''}`;
    shader.vertexShader = defines + shader.vertexShader
      .replace('#include <common>', `#include <common>\n${vertexHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPhase = 0.;
        #ifdef USE_INSTANCING
          ${motion ? 'vPhase = float(gl_InstanceID) * 1.7;' : 'vPhase = fract(sin(dot(instanceMatrix[3].xz, vec2(12.99, 78.23))) * 437.5) * 6.283;'}
        #endif
        #ifdef EMIT
          vEmit = emit;
        #endif
        #ifdef SPIRAL
          float closing = shut * shut * (3. - 2. * shut);
          float twist = closing * along * 9.;
          transformed.xz *= mix(1., .13, closing);
          transformed.xz = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * transformed.xz;
          transformed.y *= mix(1., .16, closing);
        #endif
        ${motion}
        ${sway ? `
        float reach = ${strands ? '-position.y' : 'max(position.y, 0.)'};
        float gust = sin(uTime * .7 + vPhase) + .5 * sin(uTime * 1.63 + vPhase * 2.1 + position.y * ${strands ? '.35' : '.8'});
        transformed.x += gust * reach * ${sway.toFixed(4)};
        transformed.z += cos(uTime * .53 + vPhase * 1.7 + position.y * .3) * reach * ${(sway * 0.8).toFixed(4)};` : ''}
        vec4 worldAt = vec4(transformed, 1.);
        vec3 worldN = objectNormal;
        #ifdef USE_INSTANCING
          worldAt = instanceMatrix * worldAt; worldN = mat3(instanceMatrix) * worldN;
        #endif
        vWp = (modelMatrix * worldAt).xyz;
        vWn = normalize(mat3(modelMatrix) * worldN);`);
    shader.fragmentShader = defines + shader.fragmentShader
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${SAFE}`)
      .replace('#include <common>', '#include <common>\n#define WORLD_HEAD')
      .replace('void main() {', `${fragmentHead}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${detail}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${detail ? `normal = bumped(normal, relief, ${bump}, faceDirection);` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec4 around = texture2D(uGlow, (vWp.xz - uGlowRect.xy) * uGlowRect.zw);
        float above = vWp.y - around.a;
        float reachUp = exp(-max(above, 0.) * .3) * step(-6., above);
        float facing = ${surface === 'ground' ? '1.' : '.72 - .4 * vWn.y'};
        totalEmissiveRadiance += (diffuseColor.rgb + .012) * around.rgb * reachUp * facing * ${(2.6 * receive).toFixed(2)};
        ${leaf ? `
        // moonlight passing through thin leaves
        totalEmissiveRadiance += diffuseColor.rgb * vec3(.10,.26,.24) * (.4 + .6 * abs(dot(normalize(vViewPosition), normalize(vNormal))));` : ''}
        #ifdef EMIT
          float breathe = .72 + .28 * sin(uTime * 1.1 + vPhase + vWp.y * .5);
          totalEmissiveRadiance += vEmit * breathe${strands ? ' * (1. + uSignal * 5. * exp(-pow((vWp.y - mix(32., -2., uSignal)) / 5., 2.)))' : ''};
        #endif
        ${veins ? `
        float line = tri(vWp * vec3(.16, .055, .16) + 3.);
        float vein = smoothstep(.028, .0, abs(line - .5)) * exp(-max(above, 0.) * ${surface === 'ground' ? '1.' : '.13'});
        float travel = .35 + .65 * pow(.5 + .5 * sin(vWp.y * 1.1 + vWp.x * .5 - uTime * 1.2), 3.);
        totalEmissiveRadiance += vec3(.03,.55,.75) * vein * travel * ${veins.toFixed(2)};` : ''}`);
  };
  const key = [surface, emit, sway, veins, spiral, leaf, strands, receive, motion].join();
  material.customProgramCacheKey = () => key;
  return material;
}

const standard = (color, roughness, options, extra) => enhance(
  new MeshStandardMaterial({ color, roughness, metalness: 0, ...extra }), options);

/** Every opaque thing in the world uses one of these, to keep programs few. */
export function createMaterials() {
  return {
    bark: standard('#4a4552', 0.95, { surface: 'bark', veins: 0.75 }),
    rock: standard('#5a6274', 0.95, { surface: 'rock' }),
    stone: standard('#a3adc0', 0.8, { surface: 'stone', emit: true }, { vertexColors: true }),
    ground: standard('#ffffff', 1, { surface: 'ground', veins: 0.28 }),
    foliage: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { sway: 0.006, leaf: true, emit: true }),
    plant: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { sway: 0.045, emit: true, leaf: true }),
    spiral: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { sway: 0.01, emit: true, spiral: true, leaf: true }),
    vine: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { sway: 0.018, emit: true, strands: true }),
    crystal: standard('#ffffff', 0.12, { emit: true }, { vertexColors: true, metalness: 0.1, flatShading: true }),
    glider: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { emit: true, motion: 'float beat = sin(uTime * 2.1 + vPhase - abs(transformed.x) * .55); transformed.y += beat * pow(abs(transformed.x), 1.25) * .34; transformed.x *= 1. - .1 * abs(beat);' }),
    moth: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { emit: true, motion: 'float beat = sin(uTime * 13. + vPhase * 3.); transformed.y += beat * abs(transformed.x) * .95; transformed.x *= 1. - .35 * abs(beat);' }),
    seed: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { emit: true, motion: 'float puff = sin(uTime * 1.3 + vPhase); float away = length(transformed.xz); transformed.y += puff * away * away * .45; transformed.xz *= 1. - puff * .1;' }),
    swimmer: enhance(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { emit: true, motion: 'transformed.x += sin(uTime * 2.4 + vPhase + transformed.z * 2.2) * .13 * (1. - transformed.z); transformed.y += sin(uTime * 1.6 + vPhase) * abs(transformed.x) * .3;' }),
    shell: standard('#ffffff', 0.35, { emit: true }, { vertexColors: true, side: DoubleSide }),
  };
}

export const NOISE_GLSL = `
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 5; i++){ s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

/** Hand-written shader that shares the world's clock, noise and fog. */
export function shader({ vertex, fragment, uniforms = {}, ...options }) {
  return new ShaderMaterial({
    uniforms: { ...shared, ...uniforms },
    vertexShader: `uniform float uTime, uSignal; varying vec3 vWp; varying vec2 vUv;\n${vertex}`,
    fragmentShader: `uniform float uTime, uSignal; uniform sampler2D uNoise; uniform vec4 uFog; varying vec3 vWp; varying vec2 vUv;
      float haze(){ float d = distance(vWp, cameraPosition) * uFog.w; return 1. - exp(-d * d); }\n${fragment.trimEnd().replace(/\}$/, `${SAFE} }`)}`,
    ...options,
  });
}

export const PALETTE = Object.fromEntries(Object.entries({
  cyan: '#2fd6ff', turquoise: '#1fe0c0', violet: '#8a5bff', lilac: '#c79bff', blue: '#3f83ff', green: '#5dffa9', white: '#e6f6ff',
}).map(([name, hex]) => [name, new Color(hex)]));
