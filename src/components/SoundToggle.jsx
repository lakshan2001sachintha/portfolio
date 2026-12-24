import { useEffect, useState } from 'react';
import { pause, play, setHidden, setZone } from '../sound/soundscape';

const KEY = 'forest-sound';
const remembered = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
const remember = (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ } };

function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const zone = (event) => setZone(event.detail);
    const visibility = () => setHidden(document.hidden);
    if (document.documentElement.dataset.zone) setZone(document.documentElement.dataset.zone);
    window.addEventListener('worlds:zone', zone);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('worlds:zone', zone);
      document.removeEventListener('visibilitychange', visibility);
      pause();
    };
  }, []);

  // Browsers need a click before audio, so a returning listener's choice
  // takes effect on their first click anywhere else on the page.
  useEffect(() => {
    if (!remembered()) return undefined;
    const start = (event) => {
      window.removeEventListener('click', start);
      if (event.target.closest?.('.sound')) return;
      play().then(() => setOn(true)).catch(() => {});
    };
    window.addEventListener('click', start);
    return () => window.removeEventListener('click', start);
  }, []);

  const toggle = async () => {
    if (on) {
      pause();
      setOn(false);
      remember(false);
      return;
    }
    try {
      await play();
      setOn(true);
      remember(true);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <button type="button" className={`sound ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={toggle}>
      <span className="sound__bars" aria-hidden="true"><i /><i /><i /><i /></span>
      Sound
    </button>
  );
}

export default SoundToggle;
