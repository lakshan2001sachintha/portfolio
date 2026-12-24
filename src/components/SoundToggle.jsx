import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FiVolume2, FiVolumeX } from 'react-icons/fi';
import { pause, play, setHidden, setVolume } from '../sound/soundscape';
import Welcome from './Welcome';

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

// On unless the visitor turned it off before. The admin's preview stays quiet.
const preview = () => new URLSearchParams(window.location.search).has('preview');

function SoundToggle() {
  const [on, setOn] = useState(() => !preview() && read('sound', 'on') !== 'off'); const [asking, setAsking] = useState(false); const started = useRef(false);
  const [level, setLevel] = useState(() => { const v = Number(read('sound-volume', 0.7)); return Number.isFinite(v) ? v : 0.7; });

  useEffect(() => { setVolume(level); write('sound-volume', String(level)); }, [level]);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => { document.removeEventListener('visibilitychange', visibility); };
  }, []);

  // Starts by itself where the browser allows it. Otherwise the opening screen asks for the click it needs.
  useEffect(() => {
    if (!on) return undefined;
    let gone = false; const ask = setTimeout(() => setAsking(true), 400);
    play().then(() => { if (gone) return; clearTimeout(ask); started.current = true; setAsking(false); }).catch((error) => console.error(error));
    return () => { gone = true; clearTimeout(ask); started.current = false; pause(); };
  }, [on]);

  const begin = () => play().then(() => { started.current = true; }).catch((error) => console.error(error));
  const choose = (next) => { write('sound', next ? 'on' : 'off'); setOn(next); };
  const enter = (loud) => { if (loud) begin(); else choose(false); setAsking(false); };
  const toggle = () => { if (on && !started.current) begin(); else choose(!on); };

  return (
    <div className={`sound ${on ? 'is-on' : ''}`}>
      {on && <input type="range" min="0" max="1" step="0.05" value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label="Volume" />}
      <button type="button" onClick={toggle} aria-pressed={on} aria-label="Forest sound">
        {on ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />} <span>{on ? 'Sound on' : 'Sound off'}</span>
      </button>
      <AnimatePresence>{asking && <Welcome onEnter={enter} />}</AnimatePresence>
    </div>
  );
}

export default SoundToggle;
