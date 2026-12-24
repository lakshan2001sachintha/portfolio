import {
  AdditiveBlending, BufferGeometry, Color, DataTexture, DoubleSide, Float32BufferAttribute, LinearFilter,
  LinearMipmapLinearFilter, Mesh, PlaneGeometry, RepeatWrapping, Vector3,
} from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { LAKE, riverX } from './layout';
import { shader, shared } from './materials';
import { MOONLIGHT } from './sky';

const strip = (rows, across, at) => {
  const position = []; const uv = []; const index = [];
  for (let i = 0; i <= rows; i += 1) {
    for (let k = 0; k <= across; k += 1) {
      position.push(...at(i / rows, k / across)); uv.push(k / across, i / rows);
      if (i < rows && k < across) { const a = i * (across + 1) + k; index.push(a, a + across + 1, a + 1, a + 1, a + across + 1, a + across + 2); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(index); g.computeVertexNormals();
  return g;
};

const flowing = 'void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';

export function createRiver(from, to) {
  const material = shader({
    transparent: true, side: DoubleSide, vertex: flowing,
    fragment: `uniform sampler2D uGlow; uniform vec4 uGlowRect;
    void main(){
      vec2 a = vWp.xz * vec2(.16, .07) + vec2(0., uTime * .035), b = vWp.xz * vec2(.33, .15) + vec2(.4, uTime * .06);
      float n1 = texture2D(uNoise, a).r, n2 = texture2D(uNoise, b).r;
      vec3 n = normalize(vec3((n1 - .5) * .9, 1., (n2 - .5) * .9));
      vec3 view = normalize(cameraPosition - vWp);
      float fresnel = .05 + .95 * pow(1. - clamp(dot(n, view), 0., 1.), 4.);
      vec2 g = (vWp.xz + n.xz * 5. - uGlowRect.xy) * uGlowRect.zw;
      vec3 bank = texture2D(uGlow, g).rgb;
      float edge = smoothstep(0., .22, vUv.x) * smoothstep(1., .78, vUv.x);
      vec3 c = vec3(.004,.03,.045) + uFog.rgb * fresnel * 1.6 + bank * (.28 + fresnel) * .7;
      float thread = smoothstep(.6, .9, n1 * .55 + n2 * .6);
      c += vec3(.05,.5,.6) * thread * (.35 + .65 * edge);
      c += vec3(.6,.85,1.) * smoothstep(.985, 1., dot(reflect(-view, n), normalize(vec3(.5,.78,-.38)))) * .5;
      gl_FragColor = vec4(mix(c, uFog.rgb, haze()), smoothstep(0., .12, edge) * .94);
    }`,
  });
  return new Mesh(strip(Math.round((from - to) / 1.5), 6, (t, k) => {
    const z = from + (to - from) * t;
    return [riverX(z) + (k - 0.5) * 7.4, LAKE.level - 0.02, z];
  }), material);
}

let fallMaterial;
/** A falling curtain of water with real curvature. */
export function createFall(width, height, throwOut = 1.2) {
  fallMaterial ??= shader({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, vertex: flowing,
    fragment: `void main(){
      float t = uTime * .33;
      float a = texture2D(uNoise, vec2(vUv.x * .7, vUv.y * .55 * uFallScale(vWp) - t)).r;
      float b = texture2D(uNoise, vec2(vUv.x * 1.9 + .3, vUv.y * 1.1 - t * 1.7)).r;
      float body = smoothstep(.3, .85, a * .6 + b * .55);
      float edge = smoothstep(0., .25, vUv.x) * smoothstep(1., .75, vUv.x);
      float veil = smoothstep(0., .03, vUv.y) * pow(clamp(1. - vUv.y, 0., 1.), .8);
      vec3 c = mix(vec3(.08,.3,.42), vec3(.6,.85,.95), body) * (.25 + body * .75);
      gl_FragColor = vec4(c * edge * veil * (1. - haze()) * .8, 1.);
    }`.replace('uFallScale(vWp)', '1.'),
  });
  return new Mesh(strip(18, 6, (t, k) => {
    const x = (k - 0.5) * width * (1 + t * 0.9);
    return [x, -height * t ** 1.25, throwOut * Math.sqrt(t) + Math.cos((k - 0.5) * 3) * 0.25];
  }), fallMaterial);
}
export const releaseFalls = () => { fallMaterial?.dispose(); fallMaterial = undefined; };

function waterNormals() {
  const n = 256; const source = shared.uNoise.value.image.data; const data = new Uint8Array(n * n * 4);
  const h = (x, y) => source[((y + n) % n) * n + ((x + n) % n)] / 255;
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      const v = new Vector3((h(x - 1, y) - h(x + 1, y)) * 3.2, (h(x, y - 1) - h(x, y + 1)) * 3.2, 1).normalize();
      data.set([(v.x * 0.5 + 0.5) * 255, (v.y * 0.5 + 0.5) * 255, (v.z * 0.5 + 0.5) * 255, 255], (y * n + x) * 4);
    }
  }
  const t = new DataTexture(data, n, n);
  t.wrapS = RepeatWrapping; t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** The lake mirrors the real scene. */
export function createLake(resolution) {
  const lake = new Water(new PlaneGeometry(LAKE.rx * 2.5, LAKE.rz * 2.5), {
    textureWidth: resolution, textureHeight: resolution, waterNormals: waterNormals(),
    sunDirection: MOONLIGHT.clone(), sunColor: new Color('#9cc8ff').multiplyScalar(0.35), waterColor: new Color('#03202b'), distortionScale: 1.5, alpha: 1, fog: true,
  });
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, LAKE.level, LAKE.z);
  lake.material.uniforms.size.value = 1.4;
  return lake;
}
