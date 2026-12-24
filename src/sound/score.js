// An original ambient piece and its forest, synthesised live.
//
// Music: slow string chords, a breathy wooden flute, distant voices and soft
// plucked notes in D. Nature: wind, leaves, water, faint insects and, rarely,
// something calling a long way off. Notes are written ahead of time on the
// audio clock, so the page's own work can never make the music stumble.

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const between = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Voicings low to high. The progression breathes between D and its neighbours.
const CHORDS = [
  [38, 57, 62, 64, 69], [45, 57, 61, 64, 71], [35, 54, 62, 66, 69], [43, 55, 59, 62, 69],
  [42, 57, 62, 66, 69], [40, 55, 59, 66, 71], [43, 57, 59, 62, 66], [45, 57, 62, 64, 69],
];
const PENTATONIC = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83];
// Contours for flute phrases: [steps from the start, beats]
const PHRASES = [
  [[0, 2], [2, 1], [3, 3]], [[3, 1.5], [2, 0.75], [1, 0.75], [0, 3.5]], [[0, 1], [1, 1], [3, 1.5], [2, 3]],
  [[2, 3], [4, 1], [3, 3.5]], [[4, 1.5], [3, 0.5], [2, 1], [3, 3.5]], [[0, 1.2], [2, 0.8], [4, 2], [3, 1], [1, 3.5]],
];

/** Level of every layer in each place. Moving between places crossfades them. */
const PLACES = {
  valley: { strings: 0.8, flute: 0.9, voices: 0.3, plucks: 0.5, wind: 0.5, leaves: 0.3, stream: 0.42, falls: 0.55, insects: 0.4 },
  forest: { strings: 0.62, flute: 0.75, voices: 0.25, plucks: 0.8, wind: 0.26, leaves: 0.6, stream: 0.4, falls: 0.06, insects: 1 },
  gorge: { strings: 0.95, flute: 0.8, voices: 0.6, plucks: 0.4, wind: 0.9, leaves: 0.08, stream: 0.04, falls: 0.8, insects: 0 },
  ruins: { strings: 0.6, flute: 0.55, voices: 0.8, plucks: 0.9, wind: 0.35, leaves: 0.35, stream: 0.25, falls: 0.04, insects: 0.65 },
  lake: { strings: 0.85, flute: 0.95, voices: 1, plucks: 0.65, wind: 0.24, leaves: 0.22, stream: 0.6, falls: 0.1, insects: 0.45 },
};

export function createScore(ctx, speakers) {
  // nothing below hearing: it would only muddy small speakers
  const output = ctx.createBiquadFilter(); output.type = 'highpass'; output.frequency.value = 55; output.connect(speakers);
  const node = {
    gain(value, target) { const g = ctx.createGain(); g.gain.value = value; g.connect(target); return g; },
    filter(type, frequency, q, target) { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = q; f.connect(target); return f; },
    pan(value, target) { const p = ctx.createStereoPanner(); p.pan.value = value; p.connect(target); return p; },
    osc(type, frequency, target) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = frequency; o.connect(target); return o; },
  };
  const wander = (param, rate, depth) => { node.osc('sine', rate, node.gain(depth, param)).start(); };

  /* a wide, dark valley of an echo */
  const hall = ctx.createConvolver(); const seconds = 5.2; const tail = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) {
    const d = tail.getChannelData(c); let low = 0;
    for (let i = 0; i < d.length; i += 1) {
      const t = i / d.length; low += ((Math.random() * 2 - 1) - low) * (0.62 - t * 0.5); // the echo darkens as it fades
      d[i] = low * (1 - t) ** 3.2 * Math.min(i / 900, 1);
    }
  }
  hall.buffer = tail; hall.connect(node.gain(0.75, output));
  const echo = node.gain(1, hall);

  const buses = Object.fromEntries(Object.keys(PLACES.valley).map((name) => [name, node.gain(0, output)]));
  const sends = { strings: 0.5, flute: 0.85, voices: 1, plucks: 0.9, falls: 0.1, insects: 0.35 };
  for (const [name, amount] of Object.entries(sends)) buses[name].connect(node.gain(amount, echo));

  /* noise shared by wind, water and breath */
  const length = ctx.sampleRate * 7; const noise = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) {
    const d = noise.getChannelData(c); let a = 0; let b = 0; let e = 0;
    for (let i = 0; i < length; i += 1) { const w = Math.random() * 2 - 1; a = 0.997 * a + w * 0.03; b = 0.96 * b + w * 0.09; e = 0.6 * e + w * 0.25; d[i] = (a + b + e) * 0.5; }
    for (let i = 0; i < 9000; i += 1) { const k = i / 9000; d[length - 9000 + i] = d[length - 9000 + i] * Math.cos(k * 1.5708) + d[i] * Math.sin(k * 1.5708); }
  }
  const breath = (target, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = 9000 / ctx.sampleRate; s.playbackRate.value = rate; s.connect(target); s.start(0, Math.random() * 5); return s; };

  const windTone = node.filter('lowpass', 340, 0.4, node.filter('highpass', 130, 0.3, node.gain(0.3, buses.wind))); wander(windTone.frequency, 0.043, 170); wander(windTone.frequency, 0.071, 70); breath(windTone, 0.7);
  const gust = node.gain(0.1, buses.leaves); wander(gust.gain, 0.058, 0.07); breath(node.filter('highpass', 1700, 0.3, node.filter('lowpass', 5200, 0.2, gust)), 1.1);
  for (const [f, q, level, rate, side] of [[520, 1.6, 0.18, 0.37, -0.5], [880, 2.2, 0.13, 0.61, 0.45], [1500, 2.5, 0.09, 0.83, -0.1]]) {
    const run = node.gain(level, node.pan(side, buses.stream)); wander(run.gain, rate, level * 0.45); const tone = node.filter('bandpass', f, q, run); wander(tone.frequency, rate * 0.7, f * 0.16); breath(tone, 0.9 + rate * 0.3);
  }
  breath(node.filter('lowpass', 780, 0.2, node.filter('highpass', 110, 0.2, node.gain(0.15, buses.falls))), 0.85);
  for (const [f, flutter, swell, side] of [[4700, 11, 0.047, -0.75], [5350, 14, 0.031, 0.7]]) {
    const rise = node.gain(0.0011, node.pan(side, buses.insects)); wander(rise.gain, swell, 0.0011); const tremble = node.gain(0.5, rise); wander(tremble.gain, flutter, 0.4); node.osc('sine', f, tremble).start();
  }

  /* instruments; each cleans up after itself */
  const finish = (sources, end, last) => { sources.forEach((s) => s.stop(end)); sources[0].onended = () => last.disconnect(); };

  function strings(midi, at, hold, level, side) {
    const pan = node.pan(side, buses.strings); const swell = node.gain(0, pan); const tone = node.filter('lowpass', 420, 0.3, swell);
    tone.frequency.setValueAtTime(320, at); tone.frequency.linearRampToValueAtTime(780 + midi * 5, at + hold * 0.5); tone.frequency.linearRampToValueAtTime(340, at + hold + 4);
    swell.gain.setValueAtTime(0, at); swell.gain.linearRampToValueAtTime(level, at + hold * 0.42); swell.gain.setValueAtTime(level, at + hold * 0.7); swell.gain.linearRampToValueAtTime(0, at + hold + 4.5);
    const parts = [-6, 5].map((cents) => { const o = node.osc('sawtooth', hz(midi), tone); o.detune.value = cents + between(-1.5, 1.5); o.start(at); return o; });
    const under = node.osc('triangle', hz(midi), node.gain(0.8, tone)); under.start(at); finish([...parts, under], at + hold + 4.6, pan);
  }

  function voices(midi, at, hold, level) {
    const pan = node.pan(between(-0.4, 0.4), buses.voices); const swell = node.gain(0, pan);
    swell.gain.setValueAtTime(0, at); swell.gain.linearRampToValueAtTime(level, at + hold * 0.5); swell.gain.linearRampToValueAtTime(0, at + hold + 3.5);
    const mouth = [[400, 5, 1], [780, 7, 0.42], [2500, 9, 0.05]].map(([f, q, g]) => node.filter('bandpass', f, q, node.gain(g, swell)));
    const singers = [-9, 0, 8].map((cents, i) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(midi); o.detune.value = cents; mouth.forEach((m) => o.connect(m)); const v = node.osc('sine', 4.4 + i * 0.35, node.gain(9, o.detune)); v.start(at); v.stop(at + hold + 3.6); o.start(at); return o; });
    finish(singers, at + hold + 3.6, pan);
  }

  function flute(midi, at, length_, level) {
    const pan = node.pan(-0.12, buses.flute); const body = node.filter('lowpass', 2300, 0.3, pan); const shape = node.gain(0, body); const f = hz(midi); const end = at + length_;
    shape.gain.setValueAtTime(0, at); shape.gain.linearRampToValueAtTime(level * 0.75, at + 0.16); shape.gain.linearRampToValueAtTime(level, at + length_ * 0.45); shape.gain.setTargetAtTime(0, end - 0.12, 0.16);
    const tones = [[1, 1, 'sine'], [2, 0.16, 'sine'], [3, 0.07, 'sine'], [1, 0.12, 'triangle']].map(([k, g, type]) => { const o = node.osc(type, f * k, node.gain(g, shape)); o.detune.setValueAtTime(-35, at); o.detune.linearRampToValueAtTime(0, at + 0.13); o.start(at); return o; });
    const vibrato = node.osc('sine', between(4.5, 5.1), ctx.createGain()); const depth = ctx.createGain(); vibrato.disconnect(); vibrato.connect(depth); depth.gain.setValueAtTime(0, at + 0.3); depth.gain.linearRampToValueAtTime(11, at + Math.min(length_, 1.6)); tones.forEach((o) => depth.connect(o.detune)); vibrato.start(at);
    const air = ctx.createBufferSource(); air.buffer = noise; air.loop = true; air.connect(node.filter('highpass', f * 1.4, 0.7, node.filter('bandpass', f * 2.02, 5, node.gain(0.5, shape)))); air.start(at, Math.random() * 4);
    finish([...tones, vibrato, air], end + 1.1, pan);
  }

  function pluck(midi, at, level, side = between(-0.6, 0.6), target = buses.plucks) {
    const pan = node.pan(side, target); const shape = node.gain(0, pan); const f = hz(midi);
    shape.gain.setValueAtTime(0, at); shape.gain.linearRampToValueAtTime(level * 2, at + 0.012); shape.gain.exponentialRampToValueAtTime(0.0001, at + 2.6);
    const over = node.gain(0.22, shape); over.gain.setValueAtTime(0.22, at); over.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
    const parts = [node.osc('sine', f, shape), node.osc('sine', f * 2.005, node.gain(0.2, shape)), node.osc('sine', f * 4.02, over)]; parts.forEach((o) => o.start(at)); finish(parts, at + 2.7, pan);
  }

  /** Something gentle, far away: heard almost entirely as echo. */
  function call(at) {
    const far = node.filter('lowpass', 900, 0.2, node.gain(1, echo)); const base = pick([392, 440, 493.9]); const up = Math.random() < 0.5;
    [0, between(0.75, 1.1)].forEach((wait, i) => {
      const s = at + wait; const g = node.gain(0, far); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.021, s + 0.25); g.gain.linearRampToValueAtTime(0, s + 0.8);
      const o = node.osc('sine', base, g); const from = base * (i ? (up ? 1.122 : 0.891) : 1); o.frequency.setValueAtTime(from * 0.96, s); o.frequency.linearRampToValueAtTime(from, s + 0.22); o.frequency.linearRampToValueAtTime(from * 0.95, s + 0.8); o.start(s); o.stop(s + 0.85); if (i) o.onended = () => far.disconnect();
    });
  }

  let bar = 0; let chordAt = 0; let started = false; let callAt = 0; let chimeAt = 0; let rests = 1;

  function writeBar(at) {
    const chord = CHORDS[bar % CHORDS.length]; const hold = 9.5;
    chord.forEach((midi, i) => strings(midi, at + i * 0.18, hold - 1.5, i === 0 ? 0.042 : 0.017, (i - 2) * 0.3));
    if (bar % 2 === 0) voices(chord[3] + (bar % 4 ? 0 : 12), at + 1.5, hold - 1, 0.12);
    if (bar % 3 !== 1) { const notes = [chord[1], chord[2], chord[3], chord[4], chord[3] + 12]; notes.forEach((n, i) => { if (Math.random() < 0.72) pluck(n + 12, at + 1.2 + i * 0.95 + between(-0.05, 0.05), 0.02 + Math.random() * 0.008); }); }
    rests -= 1;
    if (rests <= 0) {
      const phrase = pick(PHRASES); const start = Math.floor(Math.random() * 4) + (Math.random() < 0.3 ? 1 : 0); let t = at + between(1.2, 2.2);
      phrase.forEach(([step, beats], i) => {
        let midi = PENTATONIC[start + step];
        // settle the last note onto the harmony underneath it
        if (i === phrase.length - 1) midi = PENTATONIC.reduce((best, n) => (chord.some((c) => (n - c) % 12 === 0) && Math.abs(n - midi) < Math.abs(best - midi) ? n : best), chord[3]);
        flute(midi, t, beats * 0.86, 0.05); t += beats * 0.82;
      });
      rests = pick([1, 2, 2, 3]);
    }
    bar += 1;
  }

  return {
    buses, pluck,
    /** Write every note that starts before `until`. */
    schedule(now, until) {
      if (!started) { started = true; chordAt = now + 0.3; callAt = now + between(14, 24); chimeAt = now + between(5, 9); }
      if (chordAt < now) chordAt = now + 0.1;
      while (chordAt < until) { writeBar(chordAt); chordAt += 8.6; }
      while (callAt < until) { if (callAt >= now) call(callAt); callAt += between(24, 48); }
      while (chimeAt < until) { if (chimeAt >= now) { const n = pick([81, 83, 86, 88, 90]); pluck(n, chimeAt, 0.009); if (Math.random() < 0.5) pluck(n + 5, chimeAt + 0.32, 0.006); } chimeAt += between(8, 17); }
    },
    place(name, at, glide) { for (const [layer, level] of Object.entries(PLACES[name] ?? PLACES.valley)) buses[layer].gain.setTargetAtTime(level, at, glide); },
  };
}
