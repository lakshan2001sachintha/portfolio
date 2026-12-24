import {
  AdditiveBlending, BackSide, BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, IcosahedronGeometry, Mesh, NormalBlending,
  PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { fbm, rng, smoothstep } from '../world/random';

/* A burnt valley under a live volcano. Real geometry with one shared stone
   shader; no post-processing, so it stays light enough to sit behind a form. */

const CONE = { x: 17, z: -74 };
const uniforms = { uTime: { value: 0 }, uHeat: { value: 0 }, uPixels: { value: 800 } };

function height(x, z) {
  const d = Math.hypot(x - CONE.x, z - CONE.z); const a = Math.atan2(z - CONE.z, x - CONE.x);
  const gullies = 1 + 0.028 * Math.sin(a * 9 + d * 0.12) + 0.016 * Math.sin(a * 23);
  const cone = 43 * Math.exp(-((d / 25) ** 1.05)) * gullies - 19 * smoothstep(7.5, 1, d);
  const ridges = (1 - Math.abs(fbm(x * 0.035 + 7, z * 0.035, 1, 5) * 2 - 1)) ** 2;
  const side = smoothstep(9, 46, Math.abs(x + z * 0.06));
  return cone + ridges * (1.2 + side * 17) * smoothstep(14, 40, d) - 1.4 + fbm(x * 0.3, z * 0.3, 4, 3) * 0.9;
}

const NOISE = `
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vnoise(p)*.55 + vnoise(p*2.1+3.)*.28 + vnoise(p*4.3+7.)*.17; }
vec3 haze(vec3 c, vec3 at){ float d = distance(at, cameraPosition); float f = 1. - exp(-pow(d * .0125, 1.6)); vec3 far = mix(vec3(.012,.0075,.0072), vec3(.085,.017,.008), smoothstep(26., 4., length(at.xy - vec2(${CONE.x}.,24.)) * .5) * .75); return mix(c, far, f); }`;
const TONE = 'vec3 x = max(c, 0.); c = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), 1.);';

const stone = (extra) => new ShaderMaterial({
  uniforms: { ...uniforms, uCracks: { value: 1 }, ...extra },
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vL; void main(){ vL = position; vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float uTime, uHeat, uCracks; varying vec3 vP; varying vec3 vN; varying vec3 vL; ${NOISE}
  // distance to the border between two cells: the seams between cooled plates
  float seam(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8., b = 8.; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(x,y); vec2 o = vec2(hash(vec3(i+g,1.)), hash(vec3(i+g,7.))); float d = length(g + o - f); if (d < a){ b = a; a = d; } else if (d < b) b = d; } return b - a; }
  void main(){
    vec3 n = normalize(vN); float grain = fbm(vL * 1.7), broad = fbm(vL * .21);
    vec3 e = vec3(.06, 0., 0.); vec3 bump = vec3(vnoise(vL*2.6+e) - vnoise(vL*2.6-e), 0., vnoise(vL*2.6+e.zyx) - vnoise(vL*2.6-e.zyx)); n = normalize(n - bump * 2.2);
    vec3 rock = mix(vec3(.010,.0095,.0095), vec3(.05,.046,.043), grain * grain);
    rock = mix(rock, vec3(.105,.098,.092), smoothstep(.6, 1., n.y + (broad - .5) * .9 + (grain - .5) * .5) * .5); // settled ash
    vec3 view = normalize(cameraPosition - vP);
    float key = max(dot(n, normalize(vec3(-.55,.62,.5))), 0.);
    vec3 toFire = vec3(${CONE.x}., 25., ${CONE.z}.) - vP; float fire = max(dot(n, normalize(toFire)) * .8 + .2, 0.) * 900. / (900. + dot(toFire, toFire));
    vec3 c = rock * (vec3(.50,.52,.56) * key * 1.15 + vec3(.05,.042,.04)) + rock * vec3(3.6,.8,.26) * fire * (.95 + uHeat);
    c += vec3(.62,.55,.5) * pow(max(dot(n, normalize(view + vec3(-.55,.62,.5))), 0.), 34.) * .07 * (1. - grain); // obsidian glint
    vec2 q = vL.xz * .2 + (vec2(vnoise(vL * .5), vnoise(vL * .5 + 9.)) - .5) * .9;
    float mask = smoothstep(.5, .74, fbm(vL * .085 + 4.)) * smoothstep(-.1, .55, vN.y);
    float s = seam(q); float beat = .7 + .3 * sin(uTime * .6 + broad * 22.);
    float glow = (smoothstep(.055, .0, s) + .2 * smoothstep(.24, .0, s)) * mask;
    vec2 r = vP.xz - vec2(${CONE.x}., ${CONE.z}.); float d = length(r), a = atan(r.y, r.x);
    float run = fbm(vec3(a * 3.4, d * .05 - uTime * .035, 2.)); float river = smoothstep(.075, .0, abs(run - .5)) * smoothstep(31., 5., d) * smoothstep(3., 7., d);
    float mouth = smoothstep(9.5, 5., d) * step(8., vP.y);
    vec3 lava = mix(vec3(.72,.055,.012), vec3(1.5,.52,.10), clamp(glow * 1.1 + river * .5 * grain * 2., 0., 1.));
    c += lava * (glow * beat * uCracks * (1.1 + uHeat) + river * uCracks * (.9 + uHeat) + mouth * .8 * uCracks);
    c = haze(c, vP); ${TONE}
  }`,
});

function drifting(count, size, seed, fragment, vertex, blending) {
  const random = rng(seed); const at = []; const kind = [];
  for (let i = 0; i < count; i += 1) { at.push(random(), random(), random()); kind.push(random()); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at, 3)); g.setAttribute('kind', new Float32BufferAttribute(kind, 1));
  const p = new Points(g, new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending,
    vertexShader: `attribute float kind; uniform float uTime, uPixels, uHeat; varying float vK, vA; void main(){ vK = kind; vec3 box = vec3(46., 24., 50.); vec3 p = position * box; ${vertex}
      vec3 mid = cameraPosition + vec3(0., 3., -26.); p = mod(p - mid + box * .5, box) - box * .5 + mid; vec4 mv = viewMatrix * vec4(p, 1.); float d = -mv.z; gl_PointSize = min(${size} * (.5 + fract(kind * 9.1)) * uPixels / max(d, .5), 26.); vA = smoothstep(.8, 4., d) * smoothstep(50., 26., d); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime, uHeat; varying float vK, vA; void main(){ vec2 q = gl_PointCoord - .5; ${fragment} }`,
  })); p.frustumCulled = false; return p;
}

export function createCaldera(canvas, { still = false, compact = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene(); const camera = new PerspectiveCamera(42, 1, 0.3, 400); const rocks = []; const random = rng(5);
  let ratio = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5); renderer.setPixelRatio(ratio); renderer.setClearColor(new Color('#100c0b'));

  const land = new PlaneGeometry(190, 170, 260, 234); land.rotateX(-Math.PI / 2); land.translate(0, 0, -50);
  const p = land.attributes.position; for (let i = 0; i < p.count; i += 1) p.setY(i, height(p.getX(i), p.getZ(i))); land.computeVertexNormals();
  scene.add(new Mesh(land, stone()));

  // stone that broke away and never came down
  const loose = stone({ uCracks: { value: 1.1 } });
  [[-13, 13.5, -34, 3.1], [-21, 19, -50, 4.6], [-6.5, 20, -54, 2.1], [30, 17, -44, 2.7], [10, 11, -20, 0.8], [-9, 8.2, -17, 0.75], [3, 25, -62, 1.7]].forEach(([x, y, z, s], k) => {
    const g = new IcosahedronGeometry(1, 12); const q = g.attributes.position; const v = new Vector3();
    for (let i = 0; i < q.count; i += 1) { v.fromBufferAttribute(q, i); const under = v.y < 0 ? 1.55 : 0.55; const r = 0.72 + 0.62 * fbm(v.x * 1.7 + k * 9 + 20, v.y * 1.7 + 20, v.z * 1.7 + 20, 4); q.setXYZ(i, v.x * r * s, v.y * r * s * under, v.z * r * s); }
    g.computeVertexNormals(); const m = new Mesh(g, loose); m.position.set(x, y, z); m.userData = { y, k }; rocks.push(m); scene.add(m);
  });

  // what is left of the trees
  const burnt = stone({ uCracks: { value: 0.35 } });
  const limb = (from, dir, length, radius, depth) => {
    const points = [from]; const heading = dir.clone();
    for (let i = 1; i <= 5; i += 1) { heading.add(new Vector3(random() - 0.5, random() * 0.3, random() - 0.5).multiplyScalar(0.34)).normalize(); points.push(points[i - 1].clone().addScaledVector(heading, length / 5)); }
    const g = new TubeGeometry(new CatmullRomCurve3(points), 12, radius, 7); const q = g.attributes.position;
    for (let ring = 0; ring <= 12; ring += 1) { const c = points[0].clone(); new CatmullRomCurve3(points).getPoint(ring / 12, c); const k = 1 - (ring / 12) * 0.86; for (let j = 0; j <= 7; j += 1) { const i = ring * 8 + j; const w = k * (0.85 + 0.3 * Math.sin(j * 2.4 + ring)); q.setXYZ(i, c.x + (q.getX(i) - c.x) * w, c.y + (q.getY(i) - c.y) * w, c.z + (q.getZ(i) - c.z) * w); } }
    g.computeVertexNormals(); scene.add(new Mesh(g, burnt));
    if (depth) for (let i = 0; i < 3; i += 1) { const a = random() * 6.28; limb(points[2 + (i % 3)], new Vector3(Math.cos(a), 0.55 + random() * 0.5, Math.sin(a)).normalize(), length * (0.38 + random() * 0.2), radius * 0.4, depth - 1); }
  };
  [[-9.5, -8, 11, 0.62], [-16, -22, 14, 0.8], [13.5, -13, 12, 0.6], [22, -27, 13, 0.75], [-26, -36, 15, 0.8], [6, -36, 9, 0.45]].forEach(([x, z, l, r]) => limb(new Vector3(x, height(x, z) - 0.6, z), new Vector3((random() - 0.5) * 0.3, 1, 0).normalize(), l, r, compact ? 1 : 2));

  scene.add(new Mesh(new SphereGeometry(300, 32, 20), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float uTime, uHeat; varying vec3 vD; ${NOISE} void main(){ vec3 d = normalize(vD); float h = d.y; vec3 fire = normalize(vec3(.19,.24,-.95)); float near = max(dot(d, fire), 0.);
      vec3 q = d * vec3(4., 7., 4.) + vec3(uTime * .008, -uTime * .004, 0.); float ash = fbm(q + fbm(q * 1.4) * 1.3);
      vec3 c = mix(vec3(.013,.008,.0075), vec3(.003,.0028,.003), smoothstep(-.02, .5, h)); c += vec3(.30,.05,.014) * (pow(near, 34.) * .95 + pow(near, 9.) * .12) * (.35 + ash * 1.1) * (1. + uHeat); c *= .55 + ash * .9; ${TONE} }`,
  })));

  // a slow column of smoke, lit from below
  const smoke = [];
  for (let i = 0; i < 13; i += 1) {
    const m = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
      uniforms: { ...uniforms, uAge: { value: 0 }, uSeed: { value: i * 3.7 } }, transparent: true, depthWrite: false, blending: NormalBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uTime, uAge, uSeed, uHeat; varying vec2 vUv; ${NOISE} void main(){ vec2 q = vUv - .5; float f = fbm(vec3(q * 3.6 + uSeed, uTime * .07 + uSeed)); float a = smoothstep(.5, .1, length(q) + (f - .5) * .42) * smoothstep(0., .14, uAge) * smoothstep(1., .55, uAge) * .62;
        vec3 c = mix(vec3(.005,.0045,.0045), vec3(.026,.021,.02), f); c += vec3(.7,.12,.025) * pow(1. - uAge, 7.) * (1.15 - vUv.y) * (.4 + f) * (.8 + uHeat); ${TONE} gl_FragColor.a = a; }`,
    })); smoke.push(m); scene.add(m);
  }
  scene.add(drifting(compact ? 130 : 280, '.085', 3, 'float d = length(q) * 2.; float a = exp(-d * d * 5.) * smoothstep(1., .6, d) * vA * (.45 + .55 * sin(uTime * (1.5 + vK * 3.) + vK * 60.)); gl_FragColor = vec4(mix(vec3(.9,.2,.05), vec3(1.,.62,.24), vK) * a, 1.);', 'p += vec3(sin(uTime * .5 + kind * 40.) * 1.4 + uTime * .5, uTime * (.7 + kind * 1.1), cos(uTime * .4 + kind * 70.) * 1.4);', AdditiveBlending));
  scene.add(drifting(compact ? 120 : 340, '.045', 8, 'float a = smoothstep(.5, .1, length(q * vec2(1., 1.5 + vK))) * vA * .34; gl_FragColor = vec4(vec3(.52,.47,.43) * (.5 + vK * .5), a);', 'p += vec3(sin(uTime * .3 + kind * 50.) * 1.2 + uTime * .35, -uTime * (.35 + kind * .4), cos(uTime * .22 + kind * 30.));', NormalBlending));

  const views = compact
    ? { from: [[2, 11, 6], [15, 17, -70]], rest: [[2, 11, 2], [15, 17, -70]] }
    : { from: [[-6, 1.9, 23], [-4, 5, -20]], rest: [[0, 6.6, 20], [6, 12.5, -60]], dive: [[14, 25, -42], [17, 24, -74]] };
  const eye = new Vector3(...(still ? views.rest[0] : views.from[0])); const look = new Vector3(...(still ? views.rest[1] : views.from[1]));
  let move = null; const pointer = { x: 0, y: 0 }; const sway = { x: 0, y: 0 };
  const go = (name, seconds) => { move = { eye: eye.clone(), look: look.clone(), to: views[name].map((v) => new Vector3(...v)), at: 0, seconds, name }; };

  let frame = 0; let last = 0; let time = still ? 30 : 0; let slow = 0; let shown = true; let dead = false;
  function draw(dt) {
    time += dt; uniforms.uTime.value = time; uniforms.uPixels.value = canvas.height;
    uniforms.uHeat.value = still ? 0.15 : 0.15 + 0.12 * Math.sin(time * 0.7) + (move?.name === 'dive' ? move.at / move.seconds : 0);
    if (move) { move.at = Math.min(move.at + dt, move.seconds); const k = move.at / move.seconds; const e = move.name === 'dive' ? k * k * (3 - 2 * k) : 1 - (1 - k) ** 3; eye.lerpVectors(move.eye, move.to[0], e); look.lerpVectors(move.look, move.to[1], e); if (k === 1 && move.name !== 'dive') move = null; }
    sway.x += (pointer.x - sway.x) * Math.min(dt * 1.6, 1); sway.y += (pointer.y - sway.y) * Math.min(dt * 1.6, 1);
    camera.position.set(eye.x + sway.x * 0.9 + Math.sin(time * 0.13) * 0.25, eye.y + sway.y * 0.4, eye.z); camera.lookAt(look);
    rocks.forEach((m) => { m.position.y = m.userData.y + Math.sin(time * 0.22 + m.userData.k * 2) * 0.5; m.rotation.y = time * 0.02 * (m.userData.k % 2 ? 1 : -1); });
    smoke.forEach((m, i) => { const age = (time * 0.022 + i / smoke.length) % 1; const s = 10 + age * 30; m.material.uniforms.uAge.value = age; m.position.set(CONE.x + age * age * 24 + Math.sin(i * 5) * 2, 22 + age * 36, CONE.z + 1 + i * 0.05); m.scale.set(s, s, 1); m.quaternion.copy(camera.quaternion); });
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (dead) return; frame = requestAnimationFrame(loop); const gap = now - last; if (gap < (compact ? 30 : 14)) return;
    last = now; if (!shown || document.hidden) return;
    draw(Math.min(gap / 1000, 0.05));
    slow = gap > 28 ? slow + 1 : Math.max(slow - 0.5, 0);
    if (slow > 22 && ratio > 0.6) { ratio = Math.max(ratio * 0.75, 0.6); renderer.setPixelRatio(ratio); slow = 0; }
  }
  function resize() { const { clientWidth: w, clientHeight: h } = canvas; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < 0.9 ? 58 : 42; camera.updateProjectionMatrix(); if (still || !frame) draw(0); }
  const track = (event) => { pointer.x = (event.clientX / window.innerWidth) * 2 - 1; pointer.y = 1 - (event.clientY / window.innerHeight) * 2; };
  const sizes = new ResizeObserver(resize); sizes.observe(canvas); const sight = new IntersectionObserver(([e]) => { shown = e.isIntersecting; }); sight.observe(canvas);
  resize(); if (!still) { window.addEventListener('pointermove', track, { passive: true }); frame = requestAnimationFrame(loop); }

  return {
    go: (name, seconds) => { if (!still) go(name, seconds); },
    dispose() { dead = true; cancelAnimationFrame(frame); sizes.disconnect(); sight.disconnect(); window.removeEventListener('pointermove', track); scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); renderer.dispose(); },
  };
}
