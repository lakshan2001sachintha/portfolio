import { useEffect, useRef } from 'react';
import { startWorlds } from './engine';

function WorldCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stop = null;
    try {
      stop = startWorlds(ref.current, { still });
    } catch (error) {
      console.error(error);
    }
    // Without WebGL2 the stylesheet paints simple planets instead.
    document.documentElement.classList.toggle('no-worlds', !stop);
    return () => stop?.();
  }, []);

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}

export default WorldCanvas;
