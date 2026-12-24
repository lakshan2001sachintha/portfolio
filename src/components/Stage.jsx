import { Component, lazy, Suspense, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STOP_NAMES, zoneOf } from '../world/stops';
import { rig, setState, useStore } from '../world/store';
import { setZone } from '../sound/soundscape';

gsap.registerPlugin(ScrollTrigger);
const World = lazy(() => import('../world/World'));

const canDraw = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

class Safety extends Component {
  static getDerivedStateFromError() { return { broken: true }; }

  state = { broken: false };

  componentDidCatch(error) { console.error(error); setState({ failed: true }); }

  render() { return this.state.broken ? null : this.props.children; }
}

/**
 * The fixed 3D world behind the page. Each `[data-stop]` element is a place in
 * it; scrolling between them flies the camera from one to the next.
 */
function Stage() {
  const [able] = useState(canDraw); const failed = useStore((s) => s.failed) || !able; const ready = useStore((s) => s.ready);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => { document.documentElement.classList.toggle('no-world', failed); document.documentElement.classList.toggle('world-ready', ready && !failed); ScrollTrigger.refresh(); }, [failed, ready]);

  useEffect(() => {
    let anchors = [];
    const glide = still ? null : gsap.quickTo(rig, 't', { duration: 1.15, ease: 'power3.out' });
    const measure = () => {
      const max = ScrollTrigger.maxScroll(window);
      anchors = STOP_NAMES.map((name) => {
        const el = document.querySelector(`[data-stop="${name}"]`); if (!el) return null; const box = el.getBoundingClientRect();
        return Math.min(Math.max(box.top + window.scrollY + box.height / 2 - window.innerHeight / 2, 0), max);
      });
      anchors[0] = 0;
      // a place nobody filled is passed over on the way to the next one
      for (let i = anchors.length - 2; i > 0; i -= 1) anchors[i] ??= anchors[i + 1];
    };
    const travel = () => {
      const y = window.scrollY; let i = 0; while (i < anchors.length - 2 && y > anchors[i + 1]) i += 1;
      const k = Math.min(Math.max((y - anchors[i]) / Math.max(anchors[i + 1] - anchors[i], 1), 0), 1);
      // linger at each place, travel in between
      const t = i + (still ? Math.round(k) : k * 0.35 + (k * k * (3 - 2 * k)) * 0.65);
      if (still) { if (rig.t !== t) { rig.t = t; window.dispatchEvent(new Event('world:move')); } } else glide(t);
      setZone(zoneOf(t));
    };
    const trigger = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: travel, onRefresh: () => { measure(); travel(); } });
    const observer = new ResizeObserver(() => ScrollTrigger.refresh()); observer.observe(document.querySelector('main'));
    measure(); travel();
    return () => { trigger.kill(); observer.disconnect(); };
  }, [still]);

  return (
    <div className={`stage ${ready ? 'is-ready' : ''}`} aria-hidden="true">
      {!failed && <Safety><Suspense fallback={null}><World still={still} /></Suspense></Safety>}
      {!failed && <p className="stage__wait">Growing the forest…</p>}
    </div>
  );
}

export default Stage;
