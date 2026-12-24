import { useEffect, useRef, useState } from 'react';
import { effects } from '../sound/soundscape';

const TURNS = 2.4;
const STEPS = 56;

// One spiral leaf: a ribbon winding up a widening cone, back pieces first.
const at = (t, inner) => {
  const angle = t * TURNS * Math.PI * 2 + 0.6;
  const radius = (10 + t ** 1.3 * 78) * (inner ? 0.36 : 1);
  return [
    100 + Math.cos(angle) * radius,
    226 - t * 158 + Math.sin(angle) * radius * 0.3 + (inner ? 13 : 0),
    Math.sin(angle),
  ];
};

const leaf = Array.from({ length: STEPS }, (_, i) => {
  const a = i / STEPS;
  const b = (i + 1.15) / STEPS;
  const [x1, y1, depth] = at(a);
  const [x2, y2] = at(b);
  const [x3, y3] = at(b, true);
  const [x4, y4] = at(a, true);
  const p = (n) => n.toFixed(1);
  return {
    depth,
    d: `M${p(x1)} ${p(y1)}L${p(x2)} ${p(y2)}L${p(x3)} ${p(y3)}L${p(x4)} ${p(y4)}Z`,
    rim: `M${p(x1)} ${p(y1)}L${p(x2)} ${p(y2)}`,
    light: 24 + (depth + 1) * 15 + a * 8,
  };
}).sort((a, b) => a.depth - b.depth);

/**
 * A cluster of touch-shy spiral plants. Touching one makes it snap shut and
 * the alarm spreads to its neighbours; they reopen once left alone.
 */
function Helicoradian({ plants, className = '' }) {
  const [shut, setShut] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const startle = (index) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShut(null), 2600);
    if (shut !== null) return;
    setShut(index);
    plants.forEach((_, i) => effects.coil(Math.abs(i - index)));
  };

  return (
    <div className={`spirals ${className}`} aria-hidden="true">
      {plants.map(([left, size, hue], i) => (
        <svg
          key={left}
          viewBox="0 0 200 260"
          className={shut === null ? '' : 'is-shut'}
          style={{ left: `${left}%`, width: `${size}%`, '--delay': `${shut === null ? i * 160 : Math.abs(i - shut) * 110}ms` }}
          onPointerEnter={() => startle(i)}
          onPointerDown={() => startle(i)}
        >
          <path d="M97 262Q95 240 100 222Q105 240 104 262Z" fill="#123047" />
          <g className="spirals__leaf">
            {leaf.map((piece) => (
              <g key={piece.d}>
                <path d={piece.d} fill={`hsl(${hue} 82% ${piece.light}%)`} />
                <path d={piece.rim} stroke={`hsl(${hue + 12} 100% ${58 + piece.depth * 18}%)`} strokeWidth="2.6" strokeLinecap="round" />
              </g>
            ))}
          </g>
        </svg>
      ))}
    </div>
  );
}

export default Helicoradian;
