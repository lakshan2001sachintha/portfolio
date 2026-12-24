const ROOT = [300, 612];
// Each group of skills shares a tier of branches: [reach, angles]
const TIERS = [[232, [152, 112, 68, 28]], [366, [139, 105, 75, 41]], [500, [122, 101, 79, 58]]];

const branches = TIERS.flatMap(([reach, angles], tier) => angles.map((angle, slot) => {
  const a = (angle * Math.PI) / 180;
  const x = ROOT[0] + Math.cos(a) * reach;
  const y = ROOT[1] - Math.sin(a) * reach;
  return {
    tier, slot, x, y,
    d: `M${ROOT[0]} ${ROOT[1]}C${ROOT[0]} ${ROOT[1] - reach * 0.52} ${x + (ROOT[0] - x) * 0.2} ${y + reach * 0.36} ${x.toFixed(1)} ${y.toFixed(1)}`,
  };
}));

const roots = [-250, -170, -90, 95, 180, 255].map((dx) => (
  `M300 ${ROOT[1] - 12}Q${300 + dx * 0.25} ${ROOT[1] + 32} ${300 + dx} ${ROOT[1] + 34 + Math.abs(dx) * 0.08}`
));

/** Skills as pods on one luminous plant; choosing one sends light up its branch. */
function SkillTree({ groups, active, onPick }) {
  return (
    <svg className="tree" viewBox="-10 60 620 620" aria-hidden="true">
      <defs>
        <radialGradient id="pod" cx=".35" cy=".3">
          <stop offset="0" stopColor="#24466e" /><stop offset="1" stopColor="#081327" />
        </radialGradient>
        <radialGradient id="heart"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#C084FC" /><stop offset="1" stopColor="#C084FC" stopOpacity="0" /></radialGradient>
      </defs>
      {roots.map((d) => <path key={d} d={d} className="tree__root" />)}
      {branches.map((b) => <path key={b.d} d={b.d} className="tree__branch" strokeWidth={9 - b.tier * 1.5} />)}
      {branches.filter((_, i) => i % 2 === 0).map((b, i) => (
        <path key={b.d} d={b.d} pathLength="1" className="tree__sap" stroke={groups[b.tier].color} style={{ animationDelay: `${-i * 1.3}s` }} />
      ))}
      <circle cx={ROOT[0]} cy={ROOT[1] - 6} r="54" fill="url(#heart)" className="tree__heart" />
      {branches.map((b) => {
        const { color, items } = groups[b.tier];
        const skill = items[b.slot];
        const on = skill === active;
        return (
          <g key={skill.name} style={{ '--accent': color }}>
            {on && <path d={b.d} pathLength="1" className="tree__signal" />}
            <g className={`pod-node ${on ? 'is-active' : ''}`} onPointerEnter={() => onPick(skill)} onClick={() => onPick(skill)}>
              <circle cx={b.x} cy={b.y} r="46" className="pod-node__glow" />
              <circle cx={b.x} cy={b.y} r="29" fill="url(#pod)" stroke={color} strokeWidth="1.5" className="pod-node__skin" />
              <skill.icon x={b.x - 13} y={b.y - 13} size={26} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default SkillTree;
