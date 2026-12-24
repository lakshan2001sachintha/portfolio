import { motion, useScroll, useTransform } from 'framer-motion';

const W = 1600;
const H = 420;

// Rolling alien ridges from layered sines; same shape on every load.
function ridge(base, height, seed) {
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 16) {
    const t = x / W;
    const y =
      Math.sin(t * 7 + seed) * 0.5 +
      Math.sin(t * 17 + seed * 2.3) * 0.28 +
      Math.abs(Math.sin(t * 31 + seed * 4.1)) * 0.22;
    d += `L${x} ${(base - y * height).toFixed(1)}`;
  }
  return `${d}L${W} ${H}Z`;
}

const far = ridge(210, 95, 1.4);
const mid = ridge(275, 62, 4.2);
const near = ridge(345, 40, 2.6);

// Tall cap-trees: [x, ground, height, cap width]
const farTrees = [[1010, 215, 96, 56], [1110, 225, 150, 86], [1500, 215, 120, 70]];
const midTrees = [[520, 300, 110, 66], [1420, 300, 190, 112]];
// Glowing stalks in the foreground: [x, ground, height, hue]
const stalks = [
  [330, 380, 74, '#38BDF8'], [352, 384, 48, '#38BDF8'], [372, 384, 92, '#F5C451'], [705, 392, 54, '#C084FC'],
  [726, 392, 84, '#38BDF8'], [980, 388, 66, '#F5C451'], [1004, 390, 42, '#C084FC'], [1188, 384, 88, '#38BDF8'], [1210, 386, 56, '#38BDF8'],
];

function CapTree({ tree: [x, ground, height, cap], fill, glow }) {
  const top = ground - height;
  return (
    <g>
      <path d={`M${x - 9} ${ground + 40}Q${x - 2} ${ground - height / 2} ${x - 4} ${top}H${x + 4}Q${x + 3} ${ground - height / 2} ${x + 11} ${ground + 40}Z`} fill={fill} />
      <ellipse cx={x} cy={top + 6} rx={cap * 0.42} ry="5" fill={glow} opacity=".75" />
      <path d={`M${x - cap / 2} ${top + 7}Q${x - cap / 2.4} ${top - cap * 0.42} ${x} ${top - cap * 0.44}Q${x + cap / 2.4} ${top - cap * 0.42} ${x + cap / 2} ${top + 7}Q${x} ${top - 5} ${x - cap / 2} ${top + 7}Z`} fill={fill} />
    </g>
  );
}

/** The ground the visitor stands on in the hero. */
function Terrain() {
  const { scrollY } = useScroll();
  const farY = useTransform(scrollY, [0, 900], [0, 170]);
  const midY = useTransform(scrollY, [0, 900], [0, 90]);

  return (
    <div className="terrain" aria-hidden="true">
      <motion.svg style={{ y: farY }} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b1d8f" /><stop offset="1" stopColor="#150c38" />
          </linearGradient>
        </defs>
        {farTrees.map((t) => <CapTree key={t[0]} tree={t} fill="#321a7a" glow="#38BDF8" />)}
        <path d={far} fill="url(#far)" />
      </motion.svg>
      <motion.svg style={{ y: midY }} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c1150" /><stop offset="1" stopColor="#0A0E17" />
          </linearGradient>
        </defs>
        {midTrees.map((t) => <CapTree key={t[0]} tree={t} fill="#1a104a" glow="#F5C451" />)}
        <path d={mid} fill="url(#mid)" />
      </motion.svg>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
        {stalks.map(([x, ground, height, hue], i) => (
          <g key={x} className="stalk" style={{ '--sway': `${4 + (i % 4)}s` }}>
            <path d={`M${x} ${ground}Q${x + 8} ${ground - height / 2} ${x} ${ground - height}`} stroke={hue} strokeOpacity=".4" strokeWidth="2.5" fill="none" />
            <circle cx={x} cy={ground - height} r="13" fill={hue} opacity=".16" />
            <circle cx={x} cy={ground - height} r="5" fill={hue} />
          </g>
        ))}
        <path d={near} fill="#070A12" />
      </svg>
    </div>
  );
}

export default Terrain;
