import { useEffect, useRef } from 'react';
import { startWorlds } from './engine';

function WorldCanvas() {
  const ref = useRef(null);

  // Publish which part of the moon the visitor is in, for visuals and sound.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        root.dataset.zone = entry.target.dataset.zone;
        window.dispatchEvent(new CustomEvent('worlds:zone', { detail: root.dataset.zone }));
      }),
      { rootMargin: '-50% 0px -49% 0px' },
    );
    document.querySelectorAll('section[data-zone]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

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
