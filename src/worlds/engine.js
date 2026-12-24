import {
  jellyFragment,
  quadVertex,
  starFragment,
  starVertex,
  worldFragments,
} from './shaders';

const STAR_COUNT = 650;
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
 * element's position, plus stars that stretch with scroll speed.
 * Returns a cleanup function, or null when WebGL2 is unavailable.
 */
export function startWorlds(canvas, { still = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const bodies = [...document.querySelectorAll('[data-world]')].map((el, i) => ({
    el,
    kind: el.dataset.world,
    light: Number(el.dataset.light ?? -0.6),
    spin: i * 1.7,
    push: 0,
    dx: 0,
    dy: 0,
  }));

  const pending = {};
  for (const { kind } of bodies) {
    pending[kind] ??= compile(gl, quadVertex, kind === 'jelly' ? jellyFragment : worldFragments[kind]);
  }
  const starProgram = finish(gl, compile(gl, starVertex, starFragment));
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

  const pointer = { x: -9999, y: -9999, sx: 0, sy: 0 };
  let time = still ? FROZEN_TIME : 0;
  let travel = 0;
  let warp = still ? 0 : 1; // arrive out of a jump
  let lastScroll = window.scrollY;
  let lastNow = performance.now();
  let slowFrames = 0;
  let raf = 0;

  const draw = (now) => {
    raf = 0;
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    const rawDt = now - lastNow;
    lastNow = now;

    if (!still) {
      time += dt;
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
    gl.uniform1f(starProgram.uniforms.uGain, 0.85);
    gl.drawArrays(gl.POINTS, 0, STAR_COUNT * 2);
    if (warp > 0.02) {
      gl.uniform1f(starProgram.uniforms.uPoint, 0);
      gl.uniform1f(starProgram.uniforms.uGain, Math.min(warp * 1.6, 0.9));
      gl.drawArrays(gl.LINES, 0, STAR_COUNT * 2);
    }

    gl.bindVertexArray(quad);
    for (const body of bodies) {
      const rect = body.el.getBoundingClientRect();
      const jelly = body.kind === 'jelly';
      const half = jelly ? rect.width / 2 : rect.width;
      let cx = rect.left + rect.width / 2;
      let cy = rect.top + rect.height / 2;
      if (half === 0 || cy + half * 1.2 < 0 || cy - half * 1.2 > height) continue;

      if (!still) {
        body.spin += dt * 0.06 + body.push;
        body.push *= 0.95;
        // Worlds lag behind the page a little, creatures dodge the cursor.
        cy += (cy - height / 2) * (jelly ? 0.25 : 0.08);
        cx -= pointer.sx * (jelly ? 40 : 18);
        cy -= pointer.sy * (jelly ? 40 : 18);
        if (jelly) {
          cx += Math.sin(time * 0.23 + body.spin) * 26;
          cy += Math.sin(time * 0.41 + body.spin) * 18;
          const ax = cx + body.dx - pointer.x;
          const ay = cy + body.dy - pointer.y;
          const distance = Math.hypot(ax, ay) || 1;
          const fear = Math.max(1 - distance / (half * 1.5), 0) * 5;
          body.dx = (body.dx + (ax / distance) * fear) * 0.985;
          body.dy = (body.dy + (ay / distance) * fear) * 0.985;
          cx += body.dx;
          cy += body.dy;
        }
      }

      programs[body.kind] ??= finish(gl, pending[body.kind]);
      const { program, uniforms } = programs[body.kind];
      gl.useProgram(program);
      gl.uniform2f(uniforms.uRes, width, height);
      gl.uniform2f(uniforms.uCenter, cx, cy);
      gl.uniform2f(uniforms.uHalf, half, half);
      gl.uniform1f(uniforms.uT, time);
      gl.uniform1f(uniforms.uSpin, jelly ? body.light * 9 : body.spin);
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
  on(window, 'pointermove', (e) => {
    if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; }
  });
  on(document, 'visibilitychange', () => { lastNow = performance.now(); schedule(); });
  if (still) on(window, 'scroll', schedule);

  // Drag a planet to spin it.
  for (const body of bodies) {
    if (body.kind === 'jelly') continue;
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
