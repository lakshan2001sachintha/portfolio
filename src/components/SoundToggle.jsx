import { useEffect, useState } from 'react';
import { FiVolume2, FiVolumeX } from 'react-icons/fi';
import { pause, play, setHidden, setVolume } from '../sound/soundscape';

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

function SoundToggle() {
  const [on, setOn] = useState(false); const [level, setLevel] = useState(() => { const v = Number(read('sound-volume', 0.7)); return Number.isFinite(v) ? v : 0.7; });

  useEffect(() => { setVolume(level); write('sound-volume', String(level)); }, [level]);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => { document.removeEventListener('visibilitychange', visibility); pause(); };
  }, []);

  const toggle = async () => {
    if (on) { pause(); setOn(false); return; }
    try { await play(); setOn(true); } catch (error) { console.error(error); }
  };

  return (
    <div className={`sound ${on ? 'is-on' : ''}`}>
      {on && <input type="range" min="0" max="1" step="0.05" value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label="Volume" />}
      <button type="button" onClick={toggle} aria-pressed={on} aria-label="Forest sound">
        {on ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />} <span>{on ? 'Sound on' : 'Sound off'}</span>
      </button>
    </div>
  );
}

export default SoundToggle;
