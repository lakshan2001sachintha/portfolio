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
  // Violet storm world with teal currents
  home: `
#define RING vec3(.96,.77,.42)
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

const blackHole = `
void main(){
  vec2 p = rot(.16) * v * 2.;
  float r = length(p);
  vec2 q = vec2(p.x, p.y / .19);
  float rr = length(q);
  float a = atan(q.y, q.x) + uT * .22 + uSpin * .5;
  float grain = fbm(vec3(cos(a) * 1.6, sin(a) * 1.6, rr * 7.));
  float streak = .3 + 1.3 * grain * grain * 1.6;
  float doppler = 1. - .65 * q.x / max(rr, .001);

  float disc = smoothstep(.66, .86, rr) * smoothstep(1.98, .95, rr) * streak * doppler;
  vec3 dc = mix(vec3(1.,.9,.68), vec3(.96,.62,.2), smoothstep(.75, 1.25, rr));
  dc = mix(dc, vec3(.49,.23,.93), smoothstep(1.15, 1.8, rr));

  // light from the far side of the disc, bent over and under the shadow
  float ha = atan(p.y, p.x) - uT * .22;
  float lens = exp(-pow((r - .64) / .085, 2.)) * (.35 + .9 * fbm(vec3(cos(ha) * 2., sin(ha) * 2., r * 9.)));
  lens *= .55 + .45 * smoothstep(-.3, .5, p.y);
  float photon = exp(-pow((r - .515) / .014, 2.));
  float halo = exp(-max(r - .5, 0.) * 3.2) * .2 * smoothstep(2., 1., r);

  vec3 back = vec3(1.,.74,.36) * lens * (1. - .4 * p.x) + vec3(1.,.93,.8) * photon + vec3(.49,.3,.95) * halo;
  if(p.y > 0.) back += dc * disc;
  float hole = smoothstep(.505, .49, r);
  vec4 col = vec4(back * (1. - hole), max(hole, clamp(lens + photon + halo * .4, 0., 1.)));
  if(p.y <= 0.){ float k = clamp(disc, 0., 1.); col = vec4(dc * disc, k) + col * (1. - k); }
  o = col * uFade * smoothstep(2., 1.8, r);
}`;

const head = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform float uT, uSpin, uLight, uFade;
${noise}`;

export const worldFragments = {
  ...Object.fromEntries(Object.entries(surfaces).map(([k, s]) => [k, head + s + planet])),
  hole: head + blackHole,
};

// Translucent creature that swims through the void
export const jellyFragment = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform float uT, uSpin, uLight, uFade;
void main(){
  float beat = sin(uT * 1.7 + uSpin);
  vec2 p = v;
  p.x += sin(p.y * 2. + uT * .6 + uSpin) * .05;
  vec3 cy = vec3(.22,.74,.97), vi = vec3(.55,.32,.98), go = vec3(.96,.77,.32), c = vec3(0.);

  vec2 b = (p - vec2(0., .4)) / vec2(.44 + beat * .035, .44 - beat * .04);
  float d = length(b);
  float hem = .1 + .05 * cos(b.x * 26.) + b.x * b.x * -.12;
  float bell = smoothstep(1., .97, d) * smoothstep(hem - .05, hem + .03, b.y);
  float ribs = .5 + .5 * cos(b.x / max(sqrt(1. - min(b.y * b.y, .98)), .15) * 15.);
  c += bell * mix(vi, cy, b.y) * (.1 + .75 * pow(d, 5.) + ribs * .14);
  c += bell * go * exp(-dot(b - vec2(0., .42), b - vec2(0., .42)) * 14.) * .7;
  c += mix(vi, cy, .4) * exp(-max(d - 1., 0.) * 9.) * .1;

  float depth = clamp((.42 - p.y) / 1.3, 0., 1.);
  float below = smoothstep(.46, .4, p.y) * pow(1. - depth, 1.5);
  for(int i = 0; i < 9; i++){
    float f = float(i) / 8. * 2. - 1.;
    float x = f * (.36 + beat * .03) * (1. - depth * .45) + sin(p.y * (5. + f) + uT * 1.5 + f * 4.) * .09 * depth;
    float w = abs(p.x - x);
    c += (i % 2 == 0 ? cy : vi) * below * (.0035 / (w + .004)) * .5 * smoothstep(.12, .0, w);
  }
  float edge = smoothstep(1., .75, max(abs(v.x), abs(v.y)));
  c *= edge * uFade;
  o = vec4(c, max(c.r, max(c.g, c.b)) * .35);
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
