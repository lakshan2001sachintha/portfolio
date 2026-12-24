import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Decode from './Decode';

const LINES = [
  'Welcome. I look after this place.',
  'Every planet here spins if you drag it.',
  'Sachintha is at Zygno, writing TypeScript.',
  'Four project worlds, further down.',
  'The black hole at the bottom answers email.',
];

/** A small local who watches the cursor and talks when clicked. */
function Alien() {
  const button = useRef(null);
  const eye = useRef(null);
  const [line, setLine] = useState(-1);
  const [talking, setTalking] = useState(false);

  useEffect(() => {
    const look = (event) => {
      const box = button.current?.getBoundingClientRect();
      if (!box || box.bottom < 0) return;
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height * 0.36);
      const reach = Math.min(Math.hypot(dx, dy) / 40, 7);
      const angle = Math.atan2(dy, dx);
      eye.current.style.transform = `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px)`;
    };
    window.addEventListener('pointermove', look, { passive: true });
    return () => window.removeEventListener('pointermove', look);
  }, []);

  useEffect(() => {
    if (!talking) return undefined;
    const timer = setTimeout(() => setTalking(false), 6000);
    return () => clearTimeout(timer);
  }, [line, talking]);

  const speak = () => {
    setLine((l) => (l + 1) % LINES.length);
    setTalking(true);
  };

  return (
    <div className="alien">
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {talking && (
            <motion.p
              key={line}
              className="alien__speech"
              initial={{ opacity: 0, scale: 0.8, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
              <Decode text={LINES[line]} step={16} />
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <motion.button
        ref={button}
        type="button"
        className="alien__body"
        onClick={speak}
        whileTap={{ scaleY: 0.86, scaleX: 1.08 }}
        aria-label="Talk to the alien"
      >
        <svg viewBox="0 0 120 150">
          <defs>
            <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#22d3ee" />
              <stop offset=".45" stopColor="#7C3AED" />
              <stop offset="1" stopColor="#2e1065" />
            </linearGradient>
            <radialGradient id="iris">
              <stop offset="0" stopColor="#F5C451" />
              <stop offset="1" stopColor="#d97706" />
            </radialGradient>
          </defs>
          <g className="alien__antennae" fill="none" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round">
            <path d="M44 32Q36 16 24 12" />
            <path d="M76 32Q84 16 96 12" />
            <circle cx="23" cy="11" r="5" fill="#F5C451" stroke="none" />
            <circle cx="97" cy="11" r="5" fill="#F5C451" stroke="none" />
          </g>
          <path className="alien__arm" d="M96 92Q114 84 113 66" fill="none" stroke="#5b21b6" strokeWidth="9" strokeLinecap="round" />
          <path d="M24 96Q8 104 11 120" fill="none" stroke="#7C3AED" strokeWidth="9" strokeLinecap="round" />
          <path d="M60 24C95 24 106 54 101 82C97 104 98 122 104 144Q92 150 84 141Q74 150 60 142Q46 150 36 141Q28 150 16 144C22 122 23 104 19 82C14 54 25 24 60 24Z" fill="url(#skin)" />
          <g fill="#38BDF8" opacity=".55">
            <circle cx="40" cy="112" r="4" /><circle cx="52" cy="122" r="2.5" /><circle cx="80" cy="108" r="3.5" /><circle cx="70" cy="120" r="2" />
          </g>
          <g className="alien__eye">
            <ellipse cx="60" cy="60" rx="25" ry="23" fill="#F8FAFC" />
            <g ref={eye} className="alien__pupil">
              <circle cx="60" cy="60" r="13" fill="url(#iris)" />
              <ellipse cx="60" cy="60" rx="4" ry="9.5" fill="#05070D" />
              <circle cx="65" cy="54" r="3" fill="#fff" />
            </g>
          </g>
          <path d="M50 94Q60 101 70 94" fill="none" stroke="#05070D" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </motion.button>
    </div>
  );
}

export default Alien;
