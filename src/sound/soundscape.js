// A living soundscape made entirely in the browser: no samples, no downloads.
// Beds (wind, water, insects, drone) are mixed by zone; animal calls and
// chimes are scheduled at random on top.

const SCALE = [293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99]; // D major pentatonic, plus G
const MIX = {
  sky: { wind: 0.2, water: 0.11, insects: 0.006, drone: 0.1, choir: 0 },
  forest: { wind: 0.08, water: 0.035, insects: 0.03, drone: 0.09, choir: 0.01 },
  tree: { wind: 0.05, water: 0.02, insects: 0.012, drone: 0.09, choir: 0.05 },
};

let ctx = null;
let master;
let wet;
let beds;
let timer = 0;
let playing = false;
let zone = 'sky';

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.random() * (b - a);

function gain(value, target) {
  const node = ctx.createGain();
  node.gain.value = value;
  node.connect(target);
  return node;
}

function filter(type, frequency, q, target) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  node.connect(target);
  return node;
}

function oscillator(type, frequency, target) {
  const node = ctx.createOscillator();
  node.type = type;
  node.frequency.value = frequency;
  node.connect(target);
  node.start();
  return node;
}

/** Slowly move an AudioParam up and down. */
const drift = (param, rate, amount) => oscillator('sine', rate, gain(amount, param));

function noiseLoop(target) {
  const length = ctx.sampleRate * 5;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) {
    const data = buffer.getChannelData(c);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      last = last * 0.94 + (Math.random() * 2 - 1) * 0.2;
      data[i] = last;
    }
    // Blend the tail into the head so the loop has no click.
    const fade = 4000;
    for (let i = 0; i < fade; i += 1) {
      const k = i / fade;
      data[length - fade + i] = data[length - fade + i] * (1 - k) + data[i] * k;
    }
  }
  const node = ctx.createBufferSource();
  node.buffer = buffer;
  node.loop = true;
  node.loopStart = 4000 / ctx.sampleRate;
  node.connect(target);
  node.start();
}

function build() {
  ctx = new AudioContext();
  const limiter = ctx.createDynamicsCompressor();
  limiter.connect(ctx.destination);
  master = gain(0, limiter);

  // A big, soft space: decaying noise as the impulse response.
  const reverb = ctx.createConvolver();
  const tail = ctx.createBuffer(2, ctx.sampleRate * 3.2, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) {
    const data = tail.getChannelData(c);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
  }
  reverb.buffer = tail;
  reverb.connect(gain(0.5, master));
  wet = gain(1, reverb);

  beds = Object.fromEntries(Object.keys(MIX.sky).map((name) => [name, gain(0, master)]));
  beds.choir.connect(wet);
  beds.insects.connect(wet);

  const wind = filter('lowpass', 420, 0.6, beds.wind);
  drift(wind.frequency, 0.07, 220);
  noiseLoop(wind);

  const water = filter('highpass', 700, 0.4, filter('lowpass', 3200, 0.3, beds.water));
  noiseLoop(water);

  // Insects: high tones chopped into trills that swell and fade.
  for (const [frequency, trill, swell, side] of [[4150, 23, 0.11, -0.7], [5200, 31, 0.07, 0.6], [3400, 14, 0.05, 0.1]]) {
    const pan = ctx.createStereoPanner();
    pan.pan.value = side;
    pan.connect(beds.insects);
    const slow = gain(0.5, pan);
    drift(slow.gain, swell, 0.5);
    const chop = gain(0.5, slow);
    drift(chop.gain, trill, 0.5);
    oscillator('sine', frequency, chop);
  }

  const drone = filter('lowpass', 520, 0.4, beds.drone);
  drift(drone.frequency, 0.04, 240);
  for (const [frequency, level] of [[73.42, 0.5], [110, 0.35], [146.83, 0.3], [147.4, 0.3], [220.4, 0.12]]) {
    oscillator('triangle', frequency, gain(level, drone));
  }

  // Airy voices for the willow.
  for (const [frequency, rate] of [[293.66, 0.05], [440, 0.07], [587.33, 0.043], [659.25, 0.031]]) {
    const swell = gain(0.4, beds.choir);
    drift(swell.gain, rate, 0.4);
    const voice = oscillator('sine', frequency, swell);
    drift(voice.detune, 4.6, 7);
  }
}

function tone({ from, to = from, at = 0, length = 0.5, level = 0.05, type = 'sine', pan = 0, fm = 0 }) {
  if (!playing) return;
  const start = ctx.currentTime + at;
  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;
  panner.connect(master);
  panner.connect(wet);
  const envelope = gain(0, panner);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(level, start + Math.min(0.02, length / 4));
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
  const voice = ctx.createOscillator();
  voice.type = type;
  voice.frequency.setValueAtTime(from, start);
  voice.frequency.exponentialRampToValueAtTime(to, start + length);
  voice.connect(envelope);
  if (fm) {
    const depth = gain(from * 0.25, voice.frequency);
    const mod = ctx.createOscillator();
    mod.frequency.value = fm;
    mod.connect(depth);
    mod.start(start);
    mod.stop(start + length);
  }
  voice.start(start);
  voice.stop(start + length + 0.05);
  voice.onended = () => panner.disconnect();
}

const calls = {
  // two rising whoops from far away
  whoop() {
    const base = between(320, 520);
    const pan = between(-0.9, 0.9);
    for (let i = 0; i < 2; i += 1) tone({ from: base, to: base * 1.9, at: i * 0.32, length: 0.3, level: 0.022, pan });
  },
  // quick descending chatter
  chatter() {
    const base = between(1300, 2100);
    const pan = between(-0.9, 0.9);
    const count = Math.floor(between(4, 9));
    for (let i = 0; i < count; i += 1) {
      tone({ from: base * (1 - i * 0.05), to: base * 0.62, at: i * 0.085, length: 0.07, level: 0.014, pan });
    }
  },
  // low throaty croak
  croak() {
    tone({ from: between(95, 150), to: 80, length: 0.5, level: 0.05, type: 'triangle', fm: 27, pan: between(-0.7, 0.7) });
  },
  // long gliding cry
  cry() {
    const base = between(700, 1000);
    tone({ from: base, to: base * 0.45, length: 1.5, level: 0.014, fm: 7, pan: between(-1, 1) });
  },
  chime() {
    const note = pick(SCALE) * 2;
    tone({ from: note, length: 2.4, level: 0.016, pan: between(-0.8, 0.8) });
    tone({ from: note * 2.01, length: 1.2, level: 0.005 });
  },
};

const HABITAT = {
  sky: ['whoop', 'cry', 'cry', 'chime'],
  forest: ['whoop', 'chatter', 'croak', 'croak', 'chime'],
  tree: ['chime', 'chime', 'chime', 'croak'],
};

function live() {
  if (playing && !document.hidden) calls[pick(HABITAT[zone])]();
  timer = setTimeout(live, between(1600, 5200));
}

function mix(seconds) {
  for (const [name, level] of Object.entries(MIX[zone])) {
    beds[name].gain.setTargetAtTime(level, ctx.currentTime, seconds);
  }
}

export function setZone(next) {
  zone = MIX[next] ? next : 'sky';
  if (playing) mix(1.6);
}

/** Must be called from a click or key press the first time. */
export async function play() {
  if (!ctx) build();
  await ctx.resume();
  playing = true;
  mix(0.4);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.7);
  clearTimeout(timer);
  timer = setTimeout(live, 1200);
}

export function pause() {
  if (!ctx) return;
  playing = false;
  clearTimeout(timer);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  setTimeout(() => { if (!playing) ctx.suspend(); }, 900);
}

/** Silence the page while its tab is in the background. */
export function setHidden(hidden) {
  if (!ctx || !playing) return;
  if (hidden) ctx.suspend();
  else ctx.resume();
}

export const effects = {
  // a leaf snapping shut
  coil(order = 0) {
    tone({ from: 900 - order * 90, to: 170, length: 0.22, level: 0.05, type: 'triangle', at: order * 0.09 });
  },
  touch(index = 0) {
    tone({ from: SCALE[index % SCALE.length], length: 1.1, level: 0.035 });
    tone({ from: SCALE[index % SCALE.length] * 2, length: 0.7, level: 0.012 });
  },
  signal() {
    SCALE.forEach((note, i) => tone({ from: note, at: i * 0.11, length: 1.8, level: 0.04, pan: i / 4 - 0.9 }));
  },
};
