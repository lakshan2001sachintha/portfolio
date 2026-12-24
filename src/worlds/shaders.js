// GLSL for every imagined world. Each planet is a single quad: the sphere,
// its atmosphere and its rings are all solved in the fragment shader.

export const quadVertex = `#version 300 es
in vec2 a;
uniform vec2 uCenter, uHalf, uRes;
out vec2 v;
void main(){
  v = a;
  vec2 c = (uCenter + vec2(a.x, -a.y) * uHalf) / uRes * 2. - 1.;
  gl_Position = vec4(c.x, -c.y, 0., 1.);
}`;

const noise = `
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = .5, s = 0.; for(int i = 0; i < 5; i++){ s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
`;

// Each surface returns its lit colour and writes self-illumination to e.
const surfaces = {
  // Ringless gas giant with one vast eye-shaped storm
  giant: `
const vec3 ATM = vec3(.3,.6,1.);
vec3 surface(vec3 n, out vec3 e){
  vec3 eye = normalize(vec3(-.3, -.16, .94));
  vec3 d = n - eye; d.y *= 1.9;
  float r = length(d);
  float pull = exp(-r * r * 9.);
  // wind the clouds around the storm
  float w = pull * 3.4; vec3 q = n;
  vec2 k = rot(w) * (q.xy - eye.xy); q.xy = mix(q.xy, eye.xy + k, step(0., n.z));
  float flow = fbm(vec3(q.x * 1.6 + uT * .012, q.y * 7., q.z * 1.6));
  float band = .5 + .5 * sin(q.y * 15. + flow * 5.5);
  float fine = fbm(vec3(q.x * 3. - uT * .02, q.y * 22., q.z * 3.) + flow);
  vec3 c = mix(vec3(.04,.1,.36), vec3(.16,.44,.86), band);
  c = mix(c, vec3(.36,.27,.8), smoothstep(.5,.75,flow) * .6);
  c = mix(c, vec3(.75,.9,1.), smoothstep(.5,.78,fine) * .5);
  float iris = smoothstep(.4, .3, r) * step(0., n.z);
  float swirl = .5 + .5 * sin(atan(d.y, d.x) * 2. + r * 34. - uT * .25 + fine * 4.);
  c = mix(c, mix(vec3(.1,.2,.55), vec3(.7,.87,1.), swirl), iris * .75);
  c = mix(c, vec3(.02,.04,.17), smoothstep(.14, .05, r) * step(0., n.z));
  e = vec3(0.);
  return c;
}`,
  // Violet storm moon with teal currents
  home: `
const vec3 ATM = vec3(.45,.36,1.);
vec3 surface(vec3 n, out vec3 e){
  float q = fbm(n * 2.1 + uT * .015);
  float f = fbm(vec3(n.x, n.y * 2.4, n.z) * 1.7 + q * 2.6);
  vec3 c = mix(vec3(.09,.04,.26), vec3(.49,.23,.93), smoothstep(.25,.75,f));
  c = mix(c, vec3(.05,.62,.78), smoothstep(.5,.68,q) * .85);
  c = mix(c, vec3(.93,.85,1.), smoothstep(.66,.85,f) * .6);
  e = vec3(.02,.5,.65) * smoothstep(.56,.7,q) * .35;
  return c;
}`,
  // Golden world whose crust is stacked like pages
  library: `
#define RING vec3(.98,.86,.6)
const vec3 ATM = vec3(1.,.72,.3);
vec3 surface(vec3 n, out vec3 e){
  float w = fbm(n * 1.6) * .55;
  float y = (n.y + w) * 13.;
  float page = abs(fract(y) - .5) * 2.;
  float tone = noise(vec3(floor(y) * 3.7, 1., 2.));
  vec3 c = mix(vec3(.34,.17,.05), vec3(.96,.77,.32), tone);
  c = mix(c, vec3(1.,.93,.74), smoothstep(.75,1.,page) * .45);
  c *= .72 + .5 * fbm(n * 9.);
  e = vec3(0.);
  return c;
}`,
  // Dark ocean wired by a glowing network
  network: `
const vec3 ATM = vec3(.22,.74,.97);
vec3 surface(vec3 n, out vec3 e){
  vec3 p = n * 3.4 + fbm(n * 3.) * .5, i = floor(p), f = fract(p);
  float d1 = 9., d2 = 9.;
  for(int z = -1; z <= 1; z++) for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){
    vec3 g = vec3(x, y, z), k = i + g;
    vec3 o = vec3(hash(k), hash(k + 19.1), hash(k + 47.7));
    float d = length(g + o - f);
    if(d < d1){ d2 = d1; d1 = d; } else d2 = min(d2, d);
  }
  float edge = d2 - d1;
  float pulse = .45 + .55 * sin(uT * 1.3 + n.y * 9. + n.x * 5.);
  float line = smoothstep(.09, 0., edge), haze = exp(-edge * 7.);
  e = vec3(.22,.74,.97) * (line * (.5 + pulse) + haze * .28) + vec3(.96,.77,.32) * smoothstep(.16, .02, d1) * 1.3;
  return mix(vec3(.01,.06,.15), vec3(.04,.24,.44), fbm(n * 4.));
}`,
  // Orchid crust split by simmering cracks
  ember: `
const vec3 ATM = vec3(.75,.5,.99);
vec3 surface(vec3 n, out vec3 e){
  float q = fbm(n * 2.3);
  float ridge = 1. - abs(fbm(n * 3. + q * 1.6 + 3.) * 2. - 1.);
  float crack = smoothstep(.9, .995, ridge);
  vec3 c = mix(vec3(.13,.05,.24), vec3(.62,.38,.88), smoothstep(.3,.72,q));
  c *= .55 + fbm(n * 11.) * .9;
  float heat = .75 + .25 * sin(uT * .9 + q * 20.);
  e = mix(vec3(.75,.3,.9), vec3(1.,.8,.36), crack) * crack * 1.25 * heat;
  return c;
}`,
  // Emerald island world, clouds and a small moon
  island: `
#define MOON
const vec3 ATM = vec3(.2,.83,.65);
vec3 surface(vec3 n, out vec3 e){
  float h = fbm(n * 2.2 + 4.) + .22 * fbm(n * 8.);
  float land = smoothstep(.56, .585, h);
  vec3 sea = mix(vec3(.01,.12,.2), vec3(.03,.5,.55), smoothstep(.4,.57,h));
  vec3 ground = mix(vec3(.6,.55,.32), vec3(.12,.58,.34), smoothstep(.57,.595,h));
  ground = mix(ground, vec3(.04,.32,.2), smoothstep(.65,.78,h));
  vec3 c = mix(sea, ground, land);
  float cloud = smoothstep(.58,.8, fbm(vec3(n.x, n.y * 1.8, n.z) * 3. + vec3(uT * .03, 0., 0.) + fbm(n * 3.)* .8 - .3));
  e = vec3(.1,.8,.6) * smoothstep(.52,.57,h) * (1. - land) * .1;
  return mix(c, vec3(.88,.97,.96), cloud * .8);
}`,
};

const planet = `
void main(){
  vec2 p = v * 2.;
  float r = length(p);
  vec3 L = normalize(vec3(uLight, .55, .5));
  vec4 col = vec4(0.);
  float aa = fwidth(r) * 1.5;

  // atmosphere bleeding past the limb
  float lit = .18 + .82 * smoothstep(-.7, .9, dot(p / max(r, .001), normalize(L.xy)));
  float glow = (exp(-max(r - 1., 0.) * 9.) * .75 + exp(-max(r - 1., 0.) * 3.) * .16) * lit * smoothstep(2., 1.3, r);
  col = vec4(ATM * glow, glow * .25);

#ifdef RING
  vec2 rp = rot(.38) * p;
  vec2 q = vec2(rp.x, rp.y / .24);
  float rr = length(q);
  float band = .25 + .75 * noise(vec3(rr * 26., 3., 1.));
  band *= smoothstep(1.3, 1.36, rr) * smoothstep(1.95, 1.82, rr) * (1. - .85 * smoothstep(.03, .0, abs(rr - 1.62)));
  band *= .3 + .7 * smoothstep(-1., .3, dot(q / rr, normalize(L.xy)));
  vec4 ring = vec4(mix(RING, ATM, smoothstep(1.4, 1.9, rr)) * band * .8, band * .7);
  if(rp.y > 0.) col = ring + col * (1. - ring.a);
#endif
#ifdef MOON
  float ma = uT * .16;
  vec2 mp = vec2(cos(ma) * 1.62, sin(ma) * .42 + cos(ma) * .3);
  vec2 md = (p - mp) / .1; float mr = length(md);
  vec4 moon = vec4(0.);
  if(mr < 1.){
    vec3 mn = vec3(md, sqrt(1. - mr * mr));
    moon = vec4(vec3(.8,.86,.9) * (.06 + max(dot(mn, L), 0.)) * (.6 + .6 * noise(mn * 4.)), 1.) * smoothstep(1., .85, mr);
  }
  if(sin(ma) > 0.) col = moon + col * (1. - moon.a);
#endif

  if(r < 1.){
    vec3 n = vec3(p, sqrt(1. - r * r));
    vec3 s = n;
    s.xy = rot(-.3) * s.xy;
    s.xz = rot(uSpin) * s.xz;
    vec3 e; vec3 base = surface(s, e);
    float d = dot(n, L);
    float day = smoothstep(-.18, .75, d);
    float rim = pow(1. - n.z, 3.);
    vec3 c = base * (day * 1.25 + .025) + e * (1. - day * .55);
    c += ATM * rim * (.12 + day * .95);
    c += ATM * smoothstep(.12, 0., abs(d + .02)) * .05;
    float m = smoothstep(1., 1. - aa, r);
    col = vec4(c, 1.) * m + col * (1. - m);
  }

#ifdef RING
  if(rp.y <= 0.) col = ring + col * (1. - ring.a);
#endif
#ifdef MOON
  if(sin(ma) <= 0.) col = moon + col * (1. - moon.a);
#endif
  o = col * uFade;
}`;

// A mountain adrift in the sky: rock, jungle, hanging vines and a waterfall
const mountain = `
float detail(vec2 q){ return fbm(vec3(q.x * 6., q.y * 2.2, uSpin)); }
float crest(float x){ return .02 + .95 * fbm(vec3(x * 2.4 + uSpin, uSpin, 0.)) - 1.1 * x * x; }
void main(){
  vec2 p = v;
  float top = crest(p.x);
  float k = clamp((p.y + .9) / 1.15, 0., 1.);
  float w = .64 * pow(k, .7) * (.78 + .4 * noise(vec3(p.y * 5., uSpin, 2.)));
  float cx = (noise(vec3(p.y * 2.2, uSpin, 7.)) - .5) * .2;
  float side = w - abs(p.x - cx) + (fbm(vec3(p * 8., uSpin)) - .5) * .17 * smoothstep(0., .25, k);
  float sd = min(side, top - p.y);
  float inside = smoothstep(0., fwidth(sd) * 1.6 + .001, sd) * step(.001, k);

  vec4 col = vec4(0.);
  float x0 = cx * 0. + .13;
  float fall = crest(x0) - .05 - p.y;
  float water = 0.;
  if(fall > 0.){
    float spread = .014 + fall * .028;
    float dx = abs(p.x - x0 - sin(fall * 3. + uSpin) * .015);
    float threads = .45 + .75 * noise(vec3(p.x * 85., p.y * 5. + uT * 2.4, uSpin));
    water = smoothstep(spread, spread * .25, dx) * threads * smoothstep(-.99, -.35, p.y);
  }
  float vines = 0.;
  for(int i = 0; i < 9; i++){
    float f = float(i), r1 = hash(vec3(f, uSpin, 3.)), r2 = hash(vec3(f, uSpin, 9.));
    float vx = (f / 8. - .5) * .95 + (r1 - .5) * .1;
    float start = .02 - abs(vx) * .3, len = .25 + r2 * .5, h = start - p.y;
    if(h > 0. && h < len){
      float d = abs(p.x - vx - sin(h * 5. + uT * .5 + f) * .018 * h);
      vines = max(vines, smoothstep(.0055, .001, d) * smoothstep(len, len * .7, h));
    }
  }

  if(inside > 0.){
    float f0 = detail(p), e = .012;
    vec3 L = normalize(vec3(uLight, .6, .45));
    vec3 n = normalize(vec3((p.x - cx) / max(w, .05) * .8 - (detail(p + vec2(e, 0.)) - f0) / e * .22,
                            .1 - (detail(p + vec2(0., e)) - f0) / e * .22, .8));
    float light = max(dot(n, L), 0.);
    vec3 rock = mix(vec3(.05,.08,.16), vec3(.36,.45,.6), f0 * 1.15) * (.18 + light * 1.2);
    float leaf = noise(vec3(p * 34., uSpin));
    float cover = smoothstep(-.02, .05, .15 + (fbm(vec3(p * 5., uSpin + 4.)) - .42) * .9 - (top - p.y) * .75);
    cover = max(cover, smoothstep(.62, .75, fbm(vec3(p.x * 5., p.y * 8., uSpin + 9.)) + n.y * .1) * .8);
    vec3 jungle = mix(vec3(.01,.1,.13), vec3(.08,.5,.4), leaf) * (.3 + light * .9);
    vec3 c = mix(rock, jungle, cover);
    float lamp = smoothstep(.86, .95, noise(vec3(p * 46., uSpin + 20.))) * cover;
    c += vec3(.1,.8,1.) * lamp * (.6 + .4 * sin(uT + p.x * 40.));
    c *= smoothstep(-.95, -.1, p.y) * .75 + .25;
    c = mix(c, vec3(.13,.24,.52), 1. - uFade);
    col = vec4(c, 1.) * inside;
  }
  vec3 vc = mix(vec3(.03,.22,.22), vec3(.13,.24,.52), 1. - uFade);
  col = vec4(vc, 1.) * vines * .85 + col * (1. - vines * .85);
  float wa = clamp(water, 0., 1.) * .8 * uFade;
  o = vec4(vec3(.72,.92,1.) * wa, wa * .8) + col * (1. - wa);
}`;

// Moonlit jungle: receding tree crowns, mist, night lights and stone arches
const jungle = `
uniform float uAspect;
float crowns(float x, float s, float k){
  float i = floor(x * k), h = 0.;
  for(int j = -1; j <= 1; j++){
    float id = i + float(j), r = hash(vec3(id, s, 1.5));
    float R = (.62 + r * .45) / k, dx = (x - (id + .5 + (r - .5) * .6) / k) / R;
    if(abs(dx) < 1.) h = max(h, sqrt(1. - dx * dx) * R * .8 + r * .75 / k);
  }
  return h;
}
vec4 arch(vec2 p, vec2 c, vec2 size, float thick){
  vec2 q = (p - c) / size;
  float wide = thick * (.75 + .9 * smoothstep(.7, -.1, q.y)) * (.75 + .6 * noise(vec3(p * 9., c.x)));
  float d = abs(length(q) - 1.) * size.x - wide;
  if(d > 0. || q.y < -.4) return vec4(0.);
  float f = fbm(vec3(p * vec2(16., 7.), 2.));
  vec3 rock = mix(vec3(.08,.15,.36), vec3(.4,.55,.85), f) * (.45 + .6 * smoothstep(-.4, 1., q.y + q.x * .4));
  rock = mix(rock, vec3(.08,.36,.4), smoothstep(.5, .62, noise(vec3(p * 13., 5.)) * .6 + q.y * .35));
  return vec4(mix(rock, vec3(.09,.19,.44), .45), smoothstep(0., -.008, d));
}
void main(){
  vec2 p = vec2(v.x * uAspect, v.y);
  vec4 col = vec4(0.);
  for(int i = 0; i < 4; i++){
    float near = 1. - float(i) / 3., s = float(i) * 7.3;
    float k = mix(8., 2.6, near), x = p.x + s;
    float top = mix(-.08, -.92, near) + (noise(vec3(x * 1.1, s, 0.)) - .4) * .34 + crowns(x, s, k);
    top += (noise(vec3(p * mix(60., 34., near), s)) - .5) * .05;
    float below = top - p.y;
    if(below < 0.) continue;
    float leaf = fbm(vec3(p * mix(34., 15., near), s));
    float clump = noise(vec3(p * k * 1.7, s + 3.));
    float light = exp(-below * k * .75) * (.4 + leaf * 1.3) + smoothstep(.5, .9, clump) * leaf * .5;
    vec3 dark = mix(vec3(.05,.13,.32), vec3(.006,.026,.05), near);
    vec3 moon = mix(vec3(.15,.34,.66), vec3(.03,.27,.3), near);
    vec3 c = mix(dark, moon, clamp(light, 0., 1.) * mix(.75, .6, near));
    c += vec3(.1,.27,.5) * smoothstep(.0, .5, below) * (1. - near) * .45;
    float lamp = smoothstep(.87, .97, noise(vec3(p * mix(52., 24., near), s + 11.)));
    vec3 hue = clump < .45 ? vec3(.15,.85,1.) : vec3(.7,.42,1.);
    c += hue * lamp * 1.1;
    col = vec4(c, 1.);
    break;
  }
  if(col.a < .5 && uAspect > .9){
    vec2 at = vec2(uAspect * .3, -.32);
    vec4 a = arch(p, at, vec2(.52, .95), .035);
    vec4 b = arch(p, at + vec2(.06, 0.), vec2(.36, .68), .022);
    vec4 c = arch(p, vec2(-uAspect * .14, -.35), vec2(.3, .5), .02);
    col = a.a > 0. ? a : (b.a > 0. ? b : c);
    col.rgb *= col.a;
  }
  o = col * smoothstep(-1., -.72, p.y);
}`;

// Under the crown of a giant willow whose hanging strands carry light
const willow = `
uniform float uAspect, uSignal;
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){
  vec2 p = vec2(v.x * uAspect, v.y);
  float y = 1. - p.y;
  vec3 pink = vec3(.96,.6,1.), violet = vec3(.55,.3,.98), cyan = vec3(.3,.8,1.), c = vec3(0.);
  float wave = (1. - uSignal) * 2.8;

  float w = .13 + .42 * pow(max(y - 1.15, 0.), 2.) + .5 * pow(max(.75 - y, 0.), 2.);
  float tx = p.x + sin(y * 2.4) * .05;
  if(abs(tx) < w * 1.25){
    float e = tx / w;
    float strand = pow(.5 + .5 * sin(e * 9. + y * 5. + fbm(vec3(e * 2., y * 2., 1.)) * 6.), 5.);
    float body = smoothstep(1.2, .8, abs(e));
    c += mix(violet, pink, strand) * body * (.025 + strand * .17) * smoothstep(0., .5, y);
    c += pink * body * strand * uSignal * exp(-pow((y - 2.4 + wave) / .3, 2.)) * 1.2;
  }

  for(int L = 0; L < 3; L++){
    float f = float(L), dens = 7. + f * 6.5, near = 1. - f * .3;
    float cell = floor(p.x * dens);
    for(int k = -1; k <= 1; k++){
      float id = cell + float(k), r = h1(id + f * 31.7), r2 = h1(id * 1.7 + f * 11.3);
      float u = abs((id + .5) / dens) / uAspect;
      float len = mix(.3, 1.9, smoothstep(.2, .95, u)) * (.6 + r * .6);
      float s = y / len;
      if(s > 1.12) continue;
      float sway = (sin(uT * .55 + r * 6.28 + y * 1.7) * .045 + sin(uT * .23 + id) * .03) * y;
      float dx = abs(p.x - (id + .5 + (r2 - .5) * .85) / dens - sway);
      float line = (.0016 * near) / (dx + .0014) * smoothstep(.09, .0, dx);
      float bead = pow(.5 + .5 * sin(y * 24. - uT * 1.1 + r * 20.), 10.);
      float surge = uSignal * exp(-pow((y - 2.4 + wave) / .28, 2.)) * 3.;
      vec3 hue = mix(mix(violet, pink, r), cyan, step(.88, r2));
      c += hue * line * smoothstep(1., .75, s) * smoothstep(0., .2, y) * (.24 + bead * .8 + surge) * near;
      c += hue * exp(-(dx * dx + (y - len) * (y - len)) * 5000.) * near * (.8 + .4 * sin(uT + r * 9.));
    }
  }
  c += mix(violet, pink, .3) * exp(-y * 2.6) * smoothstep(0., .3, y) * .22;
  c *= uFade;
  o = vec4(c, max(c.r, max(c.g, c.b)) * .3);
}`;

const head = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform float uT, uSpin, uLight, uFade;
${noise}`;

export const worldFragments = {
  ...Object.fromEntries(Object.entries(surfaces).map(([k, s]) => [k, head + s + planet])),
  mountain: head + mountain,
  jungle: head + jungle,
  willow: head + willow,
};

// Shows a scene that was rendered once, and lets its brightest dots twinkle
export const bakedFragment = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uTex; uniform float uT;
void main(){
  vec4 c = texture(uTex, v * .5 + .5);
  float lamp = smoothstep(.62, .85, max(c.g, c.b));
  float phase = dot(floor(v * vec2(60., 20.)), vec2(12.7, 7.3));
  o = vec4(c.rgb * mix(1., .55 + .6 * pow(.5 + .5 * sin(uT * .9 + phase), 2.), lamp), c.a);
}`;

// A drifting seed with fine luminous cilia
export const spriteFragment = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform float uT, uSpin, uFade;
float h1(float n){ return fract(sin(n * 91.7) * 4375.85); }
void main(){
  float beat = sin(uT * 1.4 + uSpin * 7.);
  vec2 p = v * 1.1;
  float tilt = sin(uT * .5 + uSpin * 3.) * .3;
  p = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * p;
  float r = length(p);
  vec2 q = p; q.y += p.x * p.x * (.7 + beat * .25);
  float rr = length(q), a = atan(q.x, q.y);
  a += .14 * sin(rr * 7. - uT * 1.5 + uSpin);
  float cell = a * 26. / 6.28318, id = floor(cell);
  float d = abs(fract(cell) - .5) / 26. * 6.28318 * rr;
  float len = (.52 + .3 * h1(id + uSpin)) * mix(1., .5, smoothstep(1.3, 2.4, abs(a)));
  vec3 white = vec3(.93,.96,1.), lilac = vec3(.7,.62,1.);
  vec3 c = mix(white, lilac, rr) * (.0055 / (d + .004)) * smoothstep(len, len * .2, rr) * .75;
  c += white * exp(-((rr - len) * (rr - len) + d * d) * 3600.) * .75;
  c += white * exp(-r * r * 110.) * 1.3 + lilac * exp(-r * r * 9.) * .22;
  c *= smoothstep(1., .75, length(v)) * uFade;
  o = vec4(c, max(c.r, c.b) * .3);
}`;

// Spores that rise through the forest sections
export const sporeVertex = `#version 300 es
in vec4 a; in float tint;
uniform vec2 uRes; uniform float uT, uDpr, uScroll;
out float vTint; out float vA;
void main(){
  float near = .3 + a.z * .9;
  float y = fract(a.y + uT * .012 * near + uScroll * near * .25);
  float x = a.x + sin(uT * .35 * near + a.w * 20.) * .03;
  gl_Position = vec4(x * 2. - 1., y * 2.2 - 1.1, 0., 1.);
  gl_PointSize = (3. + near * near * 11.) * uDpr;
  vA = (.35 + .65 * pow(.5 + .5 * sin(uT * (.5 + a.w) + a.w * 30.), 2.)) * mix(.9, .35, a.z);
  vTint = tint;
}`;

export const sporeFragment = `#version 300 es
precision mediump float;
in float vTint; in float vA; out vec4 o; uniform float uGain;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float m = exp(-d * d * 14.) + exp(-d * d * 3.) * .18 * smoothstep(1., .6, d);
  vec3 c = vTint < .5 ? vec3(.2,.85,1.) : (vTint < .8 ? vec3(.72,.5,1.) : vec3(.96,.8,.42));
  o = vec4(c * m * vA * uGain, 0.);
}`;

// Ground that glows where the pointer passes
export const touchVertex = `#version 300 es
in vec4 a; // x, y, age 0..1, size
uniform vec2 uRes; uniform float uDpr; out float vAge;
void main(){
  gl_Position = vec4(a.x / uRes.x * 2. - 1., 1. - a.y / uRes.y * 2., 0., 1.);
  gl_PointSize = a.w * (.45 + a.z * .75) * uDpr;
  vAge = a.z;
}`;

export const touchFragment = `#version 300 es
precision mediump float;
in float vAge; out vec4 o;
void main(){
  vec2 q = gl_PointCoord - .5; float d = length(q) * 2.;
  float lobes = .75 + .25 * sin(atan(q.y, q.x) * 7.);
  float ring = exp(-pow((d - .7 * lobes) / .16, 2.)) + exp(-d * d * 6.) * .7;
  float life = pow(1. - vAge, 2.) * smoothstep(0., .08, vAge);
  o = vec4(mix(vec3(.15,.85,1.), vec3(.55,.35,1.), vAge) * ring * life * .3 * smoothstep(1., .8, d), 0.);
}`;

export const starVertex = `#version 300 es
in vec4 a; // x, y, depth, tail
in float tint;
uniform vec2 uRes; uniform float uTravel, uWarp, uDpr;
out float vA; out float vTint;
void main(){
  float z = fract(a.z - uTravel);
  float depth = z * .96 + .04 + a.w * uWarp * .3;
  vec2 p = a.xy / depth * .5;
  p.x *= max(uRes.y / uRes.x, .6);
  gl_Position = vec4(p, 0., 1.);
  vA = smoothstep(1., .7, z) * smoothstep(0., .08, z) * (a.w > .5 ? 0. : 1.);
  gl_PointSize = a.w > .5 ? 0. : (1. + (1. - z) * 2.) * uDpr;
  vTint = tint;
}`;

export const starFragment = `#version 300 es
precision mediump float;
in float vA; in float vTint; out vec4 o;
uniform float uPoint, uGain;
void main(){
  float m = uPoint > .5 ? smoothstep(.5, .1, length(gl_PointCoord - .5)) : 1.;
  vec3 c = vTint < .72 ? vec3(.97,.98,.99) : (vTint < .88 ? vec3(.4,.8,1.) : vec3(.96,.8,.45));
  o = vec4(c * m * vA * uGain, 0.);
}`;
