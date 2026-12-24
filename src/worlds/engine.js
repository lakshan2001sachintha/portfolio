import {
  bakedFragment,
  quadVertex,
  sporeFragment,
  sporeVertex,
  spriteFragment,
  starFragment,
  starVertex,
  touchFragment,
  touchVertex,
  worldFragments,
} from './shaders';

const STAR_COUNT = 650;
const SPORE_COUNT = 110;
const TOUCHES = 24;
const TOUCH_LIFE = 1.6; // seconds
const SPINNING = new Set(['home', 'library', 'network', 'ember', 'island']);
const FROZEN_TIME = 12; // the still used when motion is reduced

function compile(gl, vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'a');
  gl.bindAttribLocation(program, 1, 'tint');
  gl.linkProgram(program);
  return program;
}

function finish(gl, program) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n');
    throw new Error(`World shader failed: ${gl.getProgramInfoLog(program)}\n${logs}`);
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i += 1) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

/**
 * Paints every `[data-world]` element in the page as a live planet at that
 * element's position, plus stars in the sky, spores in the forest and ground that glows on touch.
 * The current `data-zone` on <html> decides which of those are visible.
 * Returns a cleanup function, or null when WebGL2 is unavailable.
 */
export function startWorlds(canvas, { still = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const bodies = [...document.querySelectorAll('[data-world]')].map((el, i) => ({
    el,
    kind: el.dataset.world,
    light: Number(el.dataset.light ?? -0.6),
    spin: el.dataset.world === 'giant' ? 0 : i * 1.7,
    seed: Number(el.dataset.seed ?? i),
    push: 0,
    dx: 0,
    dy: 0,
  }));

  const pending = {};
  for (const { kind } of bodies) {
    pending[kind] ??= compile(gl, quadVertex, kind === 'sprite' ? spriteFragment : worldFragments[kind]);
  }
  const starProgram = finish(gl, compile(gl, starVertex, starFragment));
  const sporeProgram = finish(gl, compile(gl, sporeVertex, sporeFragment));
  const touchProgram = finish(gl, compile(gl, touchVertex, touchFragment));
  const bakedProgram = finish(gl, compile(gl, quadVertex, bakedFragment));
  const programs = {};

  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const starData = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    const star = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()];
    const tint = Math.random();
    starData.push(...star, 0, tint, ...star, 1, tint);
  }
  const stars = gl.createVertexArray();
  gl.bindVertexArray(stars);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(starData), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);

  const spores = gl.createVertexArray();
  gl.bindVertexArray(spores);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: SPORE_COUNT * 5 }, Math.random), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);

  const touchData = new Float32Array(TOUCHES * 4);
  const touches = [];
  const touchArray = gl.createVertexArray();
  const touchBuffer = gl.createBuffer();
  gl.bindVertexArray(touchArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, touchBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, touchData.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let width = 0;
  let height = 0;
  let quality = 1;
  let dpr = 1;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 1.75) * quality;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  // The jungle is costly and almost still, so it is painted into a texture
  // once per size and reused.
  const baked = { key: '', texture: gl.createTexture(), frame: gl.createFramebuffer() };
  const bake = (w, h, seed) => {
    const tw = Math.max(Math.round(w * dpr), 1);
    const th = Math.max(Math.round(h * dpr), 1);
    const key = `${tw}x${th}`;
    gl.bindTexture(gl.TEXTURE_2D, baked.texture);
    if (baked.key === key) return;
    baked.key = key;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, baked.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, baked.texture, 0);
    gl.viewport(0, 0, tw, th);
    gl.clear(gl.COLOR_BUFFER_BIT);
    programs.jungle ??= finish(gl, pending.jungle);
    const { program, uniforms } = programs.jungle;
    gl.useProgram(program);
    gl.uniform2f(uniforms.uRes, w, h);
    gl.uniform2f(uniforms.uCenter, w / 2, h / 2);
    gl.uniform2f(uniforms.uHalf, w / 2, h / 2);
    gl.uniform1f(uniforms.uAspect, w / h);
    gl.uniform1f(uniforms.uSpin, seed);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const pointer = { x: -9999, y: -9999, sx: 0, sy: 0 };
  let time = still ? FROZEN_TIME : 0;
  let travel = 0;
  let forest = 0; // 0 open sky, 1 under the canopy
  let signal = 0; // light sent up the willow
  let warp = still ? 0 : 1; // arrive out of a jump
  let lastScroll = window.scrollY;
  let lastNow = performance.now();
  let slowFrames = 0;
  let raf = 0;

  const draw = (now) => {
    raf = 0;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    const rawDt = now - lastNow;
    const canopy = document.documentElement.dataset.zone === 'sky' ? 0 : 1;
    forest = still ? canopy : forest + (canopy - forest) * 0.03;
    lastNow = now;

    if (!still) {
      time += dt;
      signal = Math.max(signal - dt / 2.6, 0);
      const scrolled = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      const target = Math.min(Math.abs(scrolled) / 160, 0.8);
      warp += (target - warp) * (target > warp ? 0.25 : 0.045);
      travel += dt * (0.008 + warp * 0.35);
      if (pointer.x > -9000) {
        pointer.sx += ((pointer.x / width - 0.5) - pointer.sx) * 0.05;
        pointer.sy += ((pointer.y / height - 0.5) - pointer.sy) * 0.05;
      }
      // Drop resolution on devices that cannot keep up.
      slowFrames = rawDt > 26 && rawDt < 400 ? slowFrames + 1 : Math.max(slowFrames - 1, 0);
      if (slowFrames > 45 && quality > 0.5) {
        quality = Math.max(quality - 0.2, 0.5);
        slowFrames = 0;
        resize();
      }
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindVertexArray(stars);
    gl.useProgram(starProgram.program);
    gl.uniform2f(starProgram.uniforms.uRes, width, height);
    gl.uniform1f(starProgram.uniforms.uTravel, travel);
    gl.uniform1f(starProgram.uniforms.uWarp, warp);
    gl.uniform1f(starProgram.uniforms.uDpr, dpr);
    gl.uniform1f(starProgram.uniforms.uPoint, 1);
    gl.uniform1f(starProgram.uniforms.uGain, 0.85 * (1 - forest * 0.85));
    gl.drawArrays(gl.POINTS, 0, STAR_COUNT * 2);
    if (warp > 0.02) {
      gl.uniform1f(starProgram.uniforms.uPoint, 0);
      gl.uniform1f(starProgram.uniforms.uGain, Math.min(warp * 1.6, 0.9) * (1 - forest));
      gl.drawArrays(gl.LINES, 0, STAR_COUNT * 2);
    }

    if (forest > 0.02) {
      gl.bindVertexArray(spores);
      gl.useProgram(sporeProgram.program);
      gl.uniform1f(sporeProgram.uniforms.uT, time);
      gl.uniform1f(sporeProgram.uniforms.uDpr, dpr);
      gl.uniform1f(sporeProgram.uniforms.uScroll, window.scrollY / height);
      gl.uniform1f(sporeProgram.uniforms.uGain, forest);
      gl.drawArrays(gl.POINTS, 0, SPORE_COUNT);
    }

    while (touches.length && time - touches[0].born > TOUCH_LIFE) touches.shift();
    if (touches.length) {
      touches.forEach((t, i) => touchData.set([t.x, t.y - window.scrollY, (time - t.born) / TOUCH_LIFE, t.size], i * 4));
      gl.bindVertexArray(touchArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, touchBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, touchData);
      gl.useProgram(touchProgram.program);
      gl.uniform2f(touchProgram.uniforms.uRes, width, height);
      gl.uniform1f(touchProgram.uniforms.uDpr, dpr);
      gl.drawArrays(gl.POINTS, 0, touches.length);
    }

    gl.bindVertexArray(quad);
    for (const body of bodies) {
      const rect = body.el.getBoundingClientRect();
      const sprite = body.kind === 'sprite';
      const spinning = SPINNING.has(body.kind) || body.kind === 'giant';
      // Planets need room around the sphere for atmosphere and rings.
      const halfW = spinning ? rect.width : rect.width / 2;
      const halfH = spinning ? rect.width : rect.height / 2;
      let cx = rect.left + rect.width / 2;
      let cy = rect.top + rect.height / 2;
      if (halfW === 0 || cy + halfH * 1.2 < 0 || cy - halfH * 1.2 > height) continue;

      if (!still && body.kind !== 'willow' && body.kind !== 'jungle') {
        body.spin += (body.kind === 'giant' ? 0 : dt * 0.06) + body.push;
        body.push *= 0.95;
        // Far things lag behind the page a little and lean away from the cursor.
        const depth = Number(body.el.dataset.depth ?? 18);
        cy += (cy - height / 2) * (sprite ? 0.2 : 0.08);
        cx -= pointer.sx * depth;
        cy -= pointer.sy * depth;
        if (body.kind === 'mountain') cy += Math.sin(time * 0.35 + body.seed * 2) * 9;
        if (sprite) {
          cx += Math.sin(time * 0.23 + body.seed * 2) * 30;
          cy += Math.sin(time * 0.37 + body.seed * 3) * 24;
          // Seeds are curious: they gather near a resting cursor.
          const ax = pointer.x - (cx + body.dx);
          const ay = pointer.y - (cy + body.dy);
          const distance = Math.hypot(ax, ay) || 1;
          const pull = distance < 380 ? Math.min((distance - 85) / 85, 1) * 1.1 : 0;
          body.dx = (body.dx + (ax / distance) * pull) * 0.994;
          body.dy = (body.dy + (ay / distance) * pull) * 0.994;
          cx += body.dx;
          cy += body.dy;
        }
      }

      if (body.kind === 'jungle') bake(rect.width, rect.height, body.seed);
      else programs[body.kind] ??= finish(gl, pending[body.kind]);
      const { program, uniforms } = body.kind === 'jungle' ? bakedProgram : programs[body.kind];
      gl.useProgram(program);
      gl.uniform2f(uniforms.uRes, width, height);
      gl.uniform2f(uniforms.uCenter, cx, cy);
      gl.uniform2f(uniforms.uHalf, halfW, halfH);
      gl.uniform1f(uniforms.uT, time);
      gl.uniform1f(uniforms.uSpin, spinning ? body.spin : body.seed);
      gl.uniform1f(uniforms.uAspect, halfW / halfH);
      gl.uniform1f(uniforms.uSignal, signal);
      gl.uniform1f(uniforms.uLight, body.light);
      gl.uniform1f(uniforms.uFade, Number(body.el.dataset.fade ?? 1));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (!still) schedule();
  };

  function schedule() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(draw);
  }

  const abort = new AbortController();
  const on = (target, type, handler) =>
    target.addEventListener(type, handler, { passive: true, signal: abort.signal });

  on(window, 'resize', () => { resize(); schedule(); });
  const step = (e, size) => {
    if (still) return;
    if (touches.length === TOUCHES) touches.shift();
    touches.push({ x: e.clientX, y: e.clientY + window.scrollY, born: time, size });
  };
  let lastStep = { x: 0, y: 0 };
  on(window, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (Math.hypot(e.clientX - lastStep.x, e.clientY - lastStep.y) > 70) {
      lastStep = { x: e.clientX, y: e.clientY };
      step(e, 70);
    }
  });
  on(window, 'pointerdown', (e) => step(e, 190));
  on(window, 'worlds:signal', () => { signal = still ? 0 : 1; });
  on(document, 'visibilitychange', () => { lastNow = performance.now(); schedule(); });
  if (still) on(window, 'scroll', schedule);
  if (still) on(window, 'worlds:zone', schedule);

  // Drag a planet to spin it.
  for (const body of bodies) {
    if (!SPINNING.has(body.kind) && body.kind !== 'giant') continue;
    let x = null;
    on(body.el, 'pointerdown', (e) => { x = e.clientX; body.el.setPointerCapture(e.pointerId); });
    on(body.el, 'pointermove', (e) => {
      if (x === null) return;
      const turn = (e.clientX - x) * 0.006;
      body.spin -= turn;
      body.push = -turn * 0.35;
      x = e.clientX;
      schedule();
    });
    for (const end of ['pointerup', 'pointercancel']) on(body.el, end, () => { x = null; });
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(document.body);
  resize();
  schedule();

  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
  };
}
