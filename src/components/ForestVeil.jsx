const rand = (n) => { const s = Math.sin(n * 91.3) * 43758.5453; return s - Math.floor(s); };

const freckles = Array.from({ length: 34 }, (_, i) => ({
  x: 14 + rand(i + 3) * 96, y: 40 + i * 28, r: 1.5 + rand(i) * 3, hue: ['#22d3ee', '#7C3AED', '#38BDF8'][i % 3],
}));
const vines = Array.from({ length: 9 }, (_, i) => ({
  x: 30 + i * 13 + rand(i) * 8, length: 160 + rand(i + 20) * 420, hue: i % 3 ? '#22d3ee' : '#C084FC',
}));

function Side({ flip }) {
  return (
    <svg className={flip ? 'veil__side veil__side--right' : 'veil__side'} viewBox="0 0 360 1000" preserveAspectRatio="xMinYMid slice">
      <path d="M0 0H190Q120 90 116 260Q96 420 118 620Q112 820 230 1000H0Z" fill="#07162c" />
      <path d="M0 0H84Q62 200 52 420Q60 700 96 1000H0Z" fill="#0a1c36" />
      {vines.map((vine) => (
        <g key={vine.x}>
          <path d={`M${vine.x} -10Q${vine.x + 12} ${vine.length / 2} ${vine.x} ${vine.length}`} stroke="#0f3350" strokeWidth="2.5" fill="none" />
          {[0.45, 0.62, 0.8, 1].map((t) => <circle key={t} cx={vine.x + 6 * (1 - t)} cy={vine.length * t} r={1.5 + t * 2} fill={vine.hue} />)}
        </g>
      ))}
      {freckles.map((f) => <circle key={f.y} cx={f.x} cy={f.y} r={f.r} fill={f.hue} opacity=".6" />)}
    </svg>
  );
}

/** Trunks and vines that close in once the page drops below the treetops. */
function ForestVeil() {
  return (
    <div className="veil" aria-hidden="true">
      <Side />
      <Side flip />
    </div>
  );
}

export default ForestVeil;
