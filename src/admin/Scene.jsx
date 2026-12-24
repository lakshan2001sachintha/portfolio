import { useEffect, useImperativeHandle, useRef } from 'react';

/** The 3D valley. If it cannot run, the painted background underneath stays. */
function Scene({ compact = false, ref, onReady }) {
  const canvas = useRef(null); const world = useRef(null);
  useImperativeHandle(ref, () => ({ go: (...a) => world.current?.go(...a) }), []);
  useEffect(() => {
    let gone = false; const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; const node = canvas.current;
    const lost = () => node.classList.remove('is-ready'); node.addEventListener('webglcontextlost', lost);
    import('./caldera').then(({ createCaldera }) => { if (gone) return; world.current = createCaldera(node, { still, compact }); node.classList.add('is-ready'); onReady?.(); }).catch(() => onReady?.());
    return () => { gone = true; node.removeEventListener('webglcontextlost', lost); world.current?.dispose(); world.current = null; };
  }, [compact, onReady]);
  return <div className="scene" aria-hidden="true"><canvas ref={canvas} /></div>;
}
export default Scene;
