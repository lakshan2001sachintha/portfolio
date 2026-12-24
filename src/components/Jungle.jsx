import Helicoradian from './Helicoradian';

const W = 1600;
const H = 480;

// A fern frond: a drooping spine with slender leaflets angled to its tip.
function frond(x, y, length, lean) {
  const end = [x + lean * length * 0.95, y - length * (1 - Math.abs(lean) * 0.35)];
  const bend = [x + lean * length * 0.12, y - length * (0.85 - Math.abs(lean) * 0.1)];
  const point = (t) => [0, 1].map((k) => (1 - t) ** 2 * [x, y][k] + 2 * t * (1 - t) * bend[k] + t * t * end[k]);
  let d = '';
  for (let i = 3; i <= 30; i += 1) {
    const t = i / 31;
    const [px, py] = point(t);
    const [nx, ny] = point(t + 0.01);
    const along = Math.atan2(ny - py, nx - px);
    const size = length * 0.27 * Math.sin(Math.min(0.25 + t * 0.95, 1) * Math.PI) ** 0.8 + 3;
    for (const side of [-1, 1]) {
      const a = along + side * 1.12;
      const tip = [px + Math.cos(a) * size, py + Math.sin(a) * size + size * 0.12];
      const mid = (o) => `${(px + Math.cos(a + o) * size * 0.5).toFixed(1)} ${(py + Math.sin(a + o) * size * 0.5).toFixed(1)}`;
      d += `M${px.toFixed(1)} ${py.toFixed(1)}Q${mid(0.24)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}Q${mid(-0.24)} ${px.toFixed(1)} ${py.toFixed(1)}Z`;
    }
  }
  return { d, spine: `M${x} ${y}Q${bend.join(' ')} ${end.join(' ')}`, tip: end };
}

const ferns = [
  [20, 230, 0.75], [60, 190, 1], [-20, 260, 0.3], [610, 110, -0.8], [630, 130, 0.7],
  [1520, 250, -0.8], [1590, 280, -0.3], [1480, 170, -1],
].map(([x, length, lean]) => frond(x, 485, length, lean));

const flyers = [[24, 44, 0], [33, 30, -12], [27, 62, -21]];

/** What grows around the visitor. The jungle behind is painted by the canvas. */
function Jungle() {
  return (
    <>
      <div className="jungle jungle--trees" data-world="jungle" />
      <div className="flyers" aria-hidden="true">
        {flyers.map(([top, time, delay]) => (
          <svg key={top} viewBox="-50 -30 100 60" style={{ top: `${top}%`, '--time': `${time}s`, '--delay': `${delay}s` }}>
            <g className="wing"><path d="M0 0Q-16 -20 -46 -10Q-32 -8 -28 2Q-14 -4 0 6Z" /></g>
            <g className="wing wing--right"><path d="M0 0Q16 -20 46 -10Q32 -8 28 2Q14 -4 0 6Z" /></g>
            <path d="M-3 -9Q0 -14 3 -9L2 8L6 24L0 14L-6 24L-2 8Z" />
          </svg>
        ))}
      </div>
      <div className="jungle" aria-hidden="true">
        <Helicoradian className="spirals--hero" plants={[[56, 7.5, 28], [62.5, 10.5, 22], [71.5, 13.5, 32], [83, 9.5, 20], [90, 6.5, 30]]} />
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="fern" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#12637a" /><stop offset=".8" stopColor="#071a2b" /></linearGradient>
          </defs>
          {ferns.map((fern, i) => (
            <g key={fern.d} className="fern" style={{ '--sway': `${5 + (i % 4)}s` }}>
              <path d={fern.d} fill="url(#fern)" />
              <path d={fern.spine} fill="none" stroke="#22d3ee" strokeOpacity=".7" strokeWidth="1.6" />
              <circle cx={fern.tip[0]} cy={fern.tip[1]} r="4" fill="#7dd3fc" />
            </g>
          ))}
        </svg>
      </div>
    </>
  );
}

export default Jungle;
