import {
  BackSide, Color, Group, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial,
  SphereGeometry, Vector3, WebGLRenderTarget,
} from 'three';
import { NOISE_GLSL, shader } from './materials';

export const MOONLIGHT = new Vector3(0.5, 0.78, -0.38).normalize();

/** Paint the storm giant once into a texture; it is far too rich to redo per frame. */
function bakeGiant(renderer) {
  const target = new WebGLRenderTarget(1536, 768, { generateMipmaps: false });
  target.texture.wrapS = RepeatWrapping;
  const material = new ShaderMaterial({
    blending: NoBlending, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv; ${NOISE_GLSL}
    void main(){
      float lon = (vUv.x - .5) * 6.28318, lat = (vUv.y - .5) * 3.14159;
      vec3 n = vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat));
      vec3 eye = normalize(vec3(-.18, -.2, .95)); vec3 d = n - eye; d.y *= 1.8; float r = length(d);
      float w = exp(-r * r * 8.) * 3.6; float front = step(0., n.z);
      vec2 k = mat2(cos(w), -sin(w), sin(w), cos(w)) * (n.xy - eye.xy);
      vec3 q = n; q.xy = mix(q.xy, eye.xy + k, front);
      float flow = fbm(vec3(q.x * 1.6, q.y * 7., q.z * 1.6));
      float band = .5 + .5 * sin(q.y * 17. + flow * 6.);
      float fine = fbm(vec3(q.x * 3., q.y * 24., q.z * 3.) + flow);
      vec3 c = mix(vec3(.015,.05,.17), vec3(.07,.24,.5), band);
      c = mix(c, vec3(.17,.15,.45), smoothstep(.5,.78,flow) * .55);
      c = mix(c, vec3(.5,.72,.86), smoothstep(.5,.8,fine) * .5);
      float iris = smoothstep(.42, .3, r) * front;
      float swirl = .5 + .5 * sin(atan(d.y, d.x) * 2. + r * 36. + fine * 4.);
      c = mix(c, mix(vec3(.04,.1,.28), vec3(.5,.7,.85), swirl), iris * .7);
      c = mix(c, vec3(.006,.012,.05), smoothstep(.15, .05, r) * front);
      gl_FragColor = vec4(c, 1.);
    }`,
  });
  const scene = new Scene().add(new Mesh(new PlaneGeometry(2, 2), material));
  const before = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, new OrthographicCamera());
  renderer.setRenderTarget(before);
  scene.children[0].geometry.dispose(); material.dispose();
  return target;
}

export function createSky(renderer) {
  const group = new Group();
  const horizon = { value: new Color() };
  const dome = new Mesh(new SphereGeometry(900, 32, 20), shader({
    side: BackSide, depthWrite: false, uniforms: { uHorizon: horizon },
    vertex: 'void main(){ vWp = position; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragment: `uniform vec3 uHorizon;
    float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
    void main(){
      vec3 d = normalize(vWp); float up = max(d.y, 0.);
      vec3 c = mix(uHorizon * 1.15, vec3(.004,.009,.03), pow(smoothstep(0., .75, up), .55));
      float cloud = texture2D(uNoise, d.xz / (d.y + .55) * .22).r * texture2D(uNoise, d.xy * .5 + .3).r;
      c += (vec3(.03,.09,.17) * smoothstep(.12, .6, cloud) + vec3(.07,.03,.14) * smoothstep(.25, .7, cloud)) * smoothstep(.02, .3, up);
      vec3 cell = floor(d * 190.); float s = h31(cell);
      vec3 f = fract(d * 190.) - .5;
      float star = step(.9945, s) * smoothstep(.34, .02, length(f)) * (.55 + .45 * sin(uTime * (1. + s * 3.) + s * 90.));
      c += mix(vec3(.6,.85,1.), vec3(.85,.75,1.), fract(s * 91.)) * star * smoothstep(.04, .35, up) * 1.3;
      gl_FragColor = vec4(c, 1.);
    }`,
  }));
  dome.renderOrder = 1000; // last of the solid things: only where nothing covers it
  dome.frustumCulled = false;

  const baked = bakeGiant(renderer);
  const globe = (radius, at, fragment, uniforms = {}) => {
    const mesh = new Mesh(new SphereGeometry(radius, 64, 40), shader({
      uniforms: { uHorizon: horizon, uSun: { value: MOONLIGHT.clone().set(0.72, 0.42, 0.55).normalize() }, ...uniforms },
      vertex: 'varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vWp = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragment: `uniform vec3 uHorizon, uSun; uniform sampler2D uMap; varying vec3 vN; varying vec3 vV; ${fragment}`,
      depthWrite: false,
    }));
    mesh.position.set(...at);
    mesh.renderOrder = -8;
    return mesh;
  };
  const lit = `
    float day = smoothstep(-.12, .8, dot(vN, uSun)); float facing = clamp(dot(vN, vV), 0., 1.);
    vec3 col = base * (day * 1.5 + .02) + vec3(.12,.34,.75) * pow(1. - facing, 2.6) * (day + .08) * 1.1;
    float low = smoothstep(260., 0., vWp.y - cameraPosition.y);
    gl_FragColor = vec4(mix(col, uHorizon, .16 + low * .42), smoothstep(0., .1, facing));`;
  const giant = globe(172, [70, 285, -640], `void main(){ vec3 base = texture2D(uMap, vUv + vec2(uTime * .0004, 0.)).rgb; ${lit} }`, { uMap: { value: baked.texture } });
  giant.rotation.set(0.12, -1.62, 0.3);
  const cratered = `void main(){ float a = texture2D(uNoise, vUv * vec2(2., 1.)).r, b = texture2D(uNoise, vUv * vec2(8., 4.)).r; vec3 base = mix(vec3(.05,.09,.13), TINT, a * .7 + b * .4); ${lit} }`;
  const moonA = globe(26, [-215, 300, -560], cratered.replace('TINT', 'vec3(.3,.42,.46)'));
  const moonB = globe(11, [-120, 215, -600], cratered.replace('TINT', 'vec3(.36,.26,.5)'));
  for (const globeMesh of [giant, moonA, moonB]) globeMesh.material.transparent = true;
  group.add(dome, giant, moonA, moonB);
  return { group, horizon: horizon.value, dispose: () => baked.dispose() };
}
