import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { MathUtils, NoToneMapping, PCFShadowMap, Raycaster, Vector2, Vector3 } from 'three';
import { effects } from '../sound/soundscape';
import * as content from '../content';
import { buildWorld, pickQuality } from './build';
import { cameraAt } from './layout';
import { getState, rig, setState, useStore } from './store';

const target = new Vector3(); const eye = new Vector3(); const lure = new Vector3(); const mouse = new Vector2();
const ray = new Raycaster();

function Director({ built, still }) {
  const { camera, size, gl } = useThree();
  const clock = useRef(still ? 20 : 0); const sway = useRef({ x: 0, y: 0 }); const checked = useRef(0);

  useTouch(built, camera);

  useFrame((_, delta) => {
    const dt = still ? 0 : Math.min(delta, 0.05); clock.current += dt;
    const time = clock.current; const tall = size.width / size.height;
    rig.signal = Math.max(rig.signal - dt / 3, 0); rig.arrival = Math.max(rig.arrival - dt / 3.2, 0);
    const shift = cameraAt(rig.t, eye, target);
    // on narrow screens step back so each place still fits
    const portrait = MathUtils.clamp((1.25 - tall) / 0.75, 0, 1);
    eye.lerpVectors(target, eye, 1 + portrait * (rig.t > 2.4 && rig.t < 6.6 ? 0.12 : 0.22));
    if (!still) {
      sway.current.x = MathUtils.damp(sway.current.x, rig.pointer.x, 2, dt); sway.current.y = MathUtils.damp(sway.current.y, rig.pointer.y, 2, dt);
      eye.x += sway.current.x * 0.8 + Math.sin(time * 0.17) * 0.16; eye.y += sway.current.y * 0.4 + Math.sin(time * 0.23) * 0.12;
      const arrive = rig.arrival ** 3; eye.z += arrive * 16; eye.y += arrive * 7;
    }
    camera.position.copy(eye); camera.lookAt(target);
    const fov = MathUtils.lerp(50, 64, portrait);
    if (camera.fov !== fov) { camera.fov = fov; }
    const sx = -shift * size.width * (1 - portrait); const sy = portrait * size.height * 0.2;
    camera.setViewOffset(size.width, size.height, sx, sy, size.width, size.height);
    camera.updateMatrixWorld();

    let drawn = null;
    if (rig.pointer.active && !still) {
      mouse.set(rig.pointer.x, rig.pointer.y); ray.setFromCamera(mouse, camera);
      drawn = lure.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 9);
      if (time - checked.current > 0.09) { checked.current = time; if (built.touch(ray.ray, time)) effects.coil(); }
    }
    built.settle(time, dt);
    built.spores.material.uniforms.uPixels.value = gl.domElement.height * 0.9;
    built.update({ t: rig.t, time, dt, camera, state: getState(), lure: drawn, signal: rig.signal, still });
  });
  return null;
}

/** Clicks, taps and drags on the crystals, islands and artifacts. */
function useTouch(built, camera) {
  useEffect(() => {
    const crystals = built.grove.pods.map((pod, i) => ({ mesh: pod.children.at(-1), choose: () => { if (getState().skill !== pod.userData.name) { effects.touch(i); setState({ skill: pod.userData.name }); } } }));
    const structures = built.islands.map((island) => ({ mesh: island.userData.structure, turn: island.userData }));
    const artifacts = built.ruins.artifacts.map((spot, i) => ({ mesh: spot.children.at(-1), turn: spot.userData, choose: () => { if (getState().certificate !== i) { effects.touch(i + 2); setState({ certificate: i }); } } }));
    const here = () => (rig.t > 1.6 && rig.t < 2.5 ? crystals : rig.t > 2.6 && rig.t < 6.6 ? structures : rig.t > 10.4 && rig.t < 11.6 ? artifacts : []);
    const find = (event) => {
      if (event.target.closest?.('a, button, input, textarea, label, .place__text')) return null;
      const things = here(); if (!things.length) return null;
      mouse.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2); ray.setFromCamera(mouse, camera);
      let best = null;
      for (const thing of things) { const [hit] = ray.intersectObject(thing.mesh, false); if (hit && (!best || hit.distance < best.distance)) best = { ...thing, distance: hit.distance }; }
      return best;
    };
    let held = null; let over = null; let last = 0;
    const move = (event) => {
      if (held) { if (held.id === event.pointerId && held.turn) { held.turn.push = (event.clientX - held.x) * 0.0035; held.moved += Math.abs(event.clientX - held.x); held.x = event.clientX; } return; }
      if (event.pointerType !== 'mouse' || event.timeStamp - last < 60) return;
      last = event.timeStamp; const thing = find(event);
      if (over?.turn && over.turn !== thing?.turn) over.turn.hover = 0;
      over = thing; if (over?.turn) over.turn.hover = 1;
      if (thing?.choose && !thing.turn) thing.choose();
      document.body.style.cursor = thing ? (thing.turn ? 'grab' : 'pointer') : '';
    };
    const down = (event) => { const thing = find(event); if (thing) held = { ...thing, x: event.clientX, id: event.pointerId, moved: 0 }; };
    const up = () => { if (held && held.moved < 6) held.choose?.(); held = null; };
    const drop = () => { held = null; };
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', down, { passive: true }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', drop);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', drop); document.body.style.cursor = ''; };
  }, [built, camera]);
}

function Landscape({ quality, still, onLost }) {
  const { gl, scene, camera } = useThree(); const [built, setBuilt] = useState(null); const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    let cancelled = false; let made = null;
    gl.shadowMap.autoUpdate = false;
    buildWorld({ renderer: gl, content, quality, cancelled: () => cancelled }).then(async (result) => {
      if (!result) return;
      made = result;
      if (cancelled) { made.dispose(); return; }
      scene.fog = made.fog; scene.add(made.world);
      // compile everything up front so scrolling never stutters
      camera.layers.enable(1);
      await gl.compileAsync(scene, camera);
      if (cancelled) return;
      setBuilt(made); setState({ ready: true }); invalidate();
    }).catch((error) => { console.error(error); onLost(); });
    return () => { cancelled = true; if (made) { scene.remove(made.world); made.dispose(); } };
  }, [gl, scene, camera, quality, onLost, invalidate]);

  return built && <Director built={built} still={still} />;
}

/** Without motion the view is redrawn only when something changes. */
function Redraw() {
  const invalidate = useThree((s) => s.invalidate); const skill = useStore((s) => s.skill); const certificate = useStore((s) => s.certificate);
  useEffect(() => { invalidate(); }, [invalidate, skill, certificate]);
  useEffect(() => { const go = () => invalidate(); window.addEventListener('world:move', go); return () => window.removeEventListener('world:move', go); }, [invalidate]);
  return null;
}

function World({ still }) {
  const quality = useMemo(pickQuality, []); const [level, setLevel] = useState(0); const [visible, setVisible] = useState(true); const ready = useStore((s) => s.ready);
  const lost = useMemo(() => () => setState({ failed: true }), []);
  const tier = [{ scale: 1, samples: quality.samples }, { scale: 1, samples: 0 }, { scale: 0.8, samples: 0 }, { scale: 0.62, samples: 0 }][level];
  const top = Math.min(window.devicePixelRatio || 1, quality.dpr);

  useEffect(() => {
    const change = () => setVisible(!document.hidden); document.addEventListener('visibilitychange', change);
    const move = (e) => { rig.pointer.x = (e.clientX / window.innerWidth) * 2 - 1; rig.pointer.y = 1 - (e.clientY / window.innerHeight) * 2; rig.pointer.active = true; };
    const leave = () => { rig.pointer.active = false; };
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', move, { passive: true }); document.addEventListener('pointerleave', leave);
    return () => { document.removeEventListener('visibilitychange', change); window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', move); document.removeEventListener('pointerleave', leave); };
  }, []);

  return (
    <Canvas
      shadows={{ type: PCFShadowMap }} dpr={Math.max(top * tier.scale, 0.5)} frameloop={!visible ? 'never' : still ? 'demand' : 'always'}
      camera={{ fov: 50, near: 0.3, far: 1000, position: [0, 6, 40] }}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: NoToneMapping, stencil: false }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', lost)}
    >
      <color attach="background" args={['#06121f']} />
      <Landscape quality={quality} still={still} onLost={lost} />
      {still && <Redraw />}
      {ready && !still && (
// slower machines give up edge smoothing first, then resolution
        <PerformanceMonitor ms={300} iterations={7} threshold={0.7} bounds={() => [42, 1000]} onDecline={() => setLevel((l) => Math.min(l + 1, 3))} />
      )}
      <EffectComposer multisampling={tier.samples}>
        <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.35} radius={0.72} levels={quality.name === 'lean' ? 5 : 7} />
        <Vignette offset={0.22} darkness={0.62} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}

export default World;
