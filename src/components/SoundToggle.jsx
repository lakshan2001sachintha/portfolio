import { useEffect, useRef, useState } from 'react';
import { FiVolume2, FiVolumeX } from 'react-icons/fi';
import { pause, play, setHidden, setVolume } from '../sound/soundscape';

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

// On unless the visitor turned it off before. The admin's preview stays quiet.
const preview = () => new URLSearchParams(window.location.search).has('preview');
const GESTURES = ['pointerdown', 'pointerup', 'keydown', 'click'];

function SoundToggle() {
  const [on, setOn] = useState(() => !preview() && read('sound', 'on') !== 'off'); const started = useRef(false); const button = useRef(null);
  const [level, setLevel] = useState(() => { const v = Number(read('sound-volume', 0.7)); return Number.isFinite(v) ? v : 0.7; });

  useEffect(() => { setVolume(level); write('sound-volume', String(level)); }, [level]);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => { document.removeEventListener('visibilitychange', visibility); };
  }, []);

  // Starts at once where the browser allows it, otherwise with the first click, tap or key.
  useEffect(() => {
    if (!on) return undefined;
    let gone = false;
    const stop = () => GESTURES.forEach((name) => window.removeEventListener(name, start, true));
    const start = (event) => {
      if (event && button.current?.contains(event.target)) return; // the button decides for itself
      play().then(() => { if (!gone) { started.current = true; stop(); } }).catch((error) => console.error(error));
    };
    GESTURES.forEach((name) => window.addEventListener(name, start, true));
    start();
    return () => { gone = true; started.current = false; stop(); pause(); };
  }, [on]);

  const toggle = () => {
    if (on && !started.current) { play().then(() => { started.current = true; }).catch((error) => console.error(error)); return; } // still waiting for a first click: this is it
    write('sound', on ? 'off' : 'on'); setOn(!on);
  };

  return (
    <div className={`sound ${on ? 'is-on' : ''}`}>
      {on && <input type="range" min="0" max="1" step="0.05" value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label="Volume" />}
      <button ref={button} type="button" onClick={toggle} aria-pressed={on} aria-label="Forest sound">
        {on ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />} <span>{on ? 'Sound on' : 'Sound off'}</span>
      </button>
    </div>
  );
}

export default SoundToggle;
