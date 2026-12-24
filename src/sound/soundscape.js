import { createScore } from './score';

let ctx = null; let master; let score; let timer = 0; let playing = false; let zone = 'valley'; let volume = 0.7;

const loudness = () => volume ** 1.6 * 2; // even steps to the ear

function build() {
  ctx = new AudioContext({ latencyHint: 'playback' });
  const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -9; limiter.ratio.value = 8; limiter.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = 0; master.connect(limiter);
  score = createScore(ctx, master);
}

/** Call from a click or key press the first time; browsers require it. */
export async function play() {
  if (!ctx) build();
  await ctx.resume();
  playing = true;
  score.place(zone, ctx.currentTime, 0.6);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(loudness(), ctx.currentTime, 1.3);
  clearInterval(timer);
  const write = () => score.schedule(ctx.currentTime, ctx.currentTime + 2.5);
  write(); timer = setInterval(write, 700);
}

export function pause() {
  if (!ctx) return;
  playing = false; clearInterval(timer);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.45);
  setTimeout(() => { if (!playing) ctx.suspend(); }, 2400);
}

export function setVolume(value) {
  volume = Math.min(Math.max(value, 0), 1);
  if (playing) master.gain.setTargetAtTime(loudness(), ctx.currentTime, 0.12);
}

/** Drift to the mix for another place; the music itself never restarts. */
export function setZone(next) {
  if (next === zone) return;
  zone = next;
  if (playing) score.place(zone, ctx.currentTime, 2.6);
}

export function setHidden(hidden) {
  if (!ctx || !playing) return;
  if (hidden) ctx.suspend(); else ctx.resume();
}

const SCALE = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];
const note = (midi, wait, level) => { if (playing) score.pluck(midi, ctx.currentTime + wait + 0.01, level, 0, score.buses.plucks); };
export const effects = {
  touch(i = 0) { note(SCALE[i % SCALE.length] + 12, 0, 0.03); },
  coil() { [81, 76, 71].forEach((n, i) => note(n, i * 0.07, 0.022)); },
  signal() { SCALE.forEach((n, i) => note(n + 12, i * 0.13, 0.026)); },
};
