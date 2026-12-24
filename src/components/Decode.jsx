import { useRef } from 'react';
import { useInView } from 'framer-motion';

// Draws a made-up alien letter. The same character always gets the same glyph.
function glyphPath(char) {
  let seed = Math.imul(char.toLowerCase().charCodeAt(0), 2654435761);
  const next = (n) => {
    seed = Math.imul(seed ^ (seed >>> 15), 1274126177) + 1831565813;
    return ((seed >>> 16) & 0x7fff) % n;
  };
  let x = next(3);
  let y = 0;
  let d = `M${x * 4 + 1} 1`;
  for (let i = 0; i < 4; i += 1) {
    if (i % 2) x = (x + 1 + next(2)) % 3;
    else y = (y + 1 + next(2)) % 4;
    d += next(4) === 0 ? `Q5 ${y * 4 + 1} ${x * 4 + 1} ${y * 4 + 1}` : `L${x * 4 + 1} ${y * 4 + 1}`;
  }
  const dot = next(3) * 4 + 1;
  return `${d}M${dot} 15.5h.01`;
}

/** Text that arrives in an alien script and translates itself letter by letter. */
function Decode({ text, delay = 0, step = 28 }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  let index = 0;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className={`decode ${seen ? 'is-read' : ''}`}>
        {text.split(' ').map((word, w) => (
          <span key={`${word}-${w}`}>
            {w > 0 && ' '}
            <span className="decode__word">
              {[...word].map((char, c) => {
                index += 1;
                // Uneven timing so the line resolves like a signal, not a wipe.
                const wait = delay + index * step + ((index * 7) % 5) * 45;
                return (
                  <span key={c} className="decode__char" style={{ '--wait': `${wait}ms` }}>
                    <svg viewBox="-1 -1 12 18.5"><path d={glyphPath(char)} /></svg>
                    <span>{char}</span>
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

export default Decode;
