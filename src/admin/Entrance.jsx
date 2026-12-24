import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import Scene from './Scene';
import SignIn from './SignIn';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The way in. The camera rises out of the ash while the form appears; the
 * form never waits for the 3D scene.
 */
function Entrance({ arriving = false }) {
  const navigate = useNavigate(); const scene = useRef(null); const [phase, setPhase] = useState(arriving && !calm() ? 'dark' : 'form'); const [status, setStatus] = useState(null);
  const moved = useRef(false);

  useEffect(() => {
    let gone = false; const open = () => { if (!gone) setPhase((p) => (p === 'dark' ? 'form' : p)); };
    const known = Promise.all([fetch('/api/admin/session').then((r) => r.ok), fetch('/api/admin/status').then((r) => r.json())]).catch(() => [false, { error: 'The server can’t be reached. Check your connection and reload.' }]);
    known.then(([signedIn, s]) => { if (gone) return; if (signedIn) navigate('/admin/dashboard', { replace: true }); else setStatus(s); });
    const timer = setTimeout(open, 1500); window.addEventListener('keydown', open, { once: true }); window.addEventListener('pointerdown', open, { once: true });
    return () => { gone = true; clearTimeout(timer); window.removeEventListener('keydown', open); window.removeEventListener('pointerdown', open); };
  }, [navigate]);
  useEffect(() => { if (phase === 'form') window.history.replaceState(window.history.state, '', '/admin/login'); }, [phase]);

  const ready = useCallback(() => { if (moved.current) return; moved.current = true; scene.current?.go('rest', 5.5); }, []);
  const enter = () => {
    if (calm()) { navigate('/admin/dashboard', { replace: true }); return; }
    setPhase('enter'); scene.current?.go('dive', 1.5); setTimeout(() => navigate('/admin/dashboard', { replace: true, state: { arrived: true } }), 1250);
  };
  const setup = status?.error || (status && !status.ready ? 'No admin account exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more) on the server, then reload.' : '');

  return (
    <main className={`entrance is-${phase}`}>
      <Scene ref={scene} onReady={ready} />
      <AnimatePresence>
        {phase === 'form' && (
          <motion.section className="gate" initial={{ opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20, transition: { duration: 0.35 } }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <h1>Portfolio admin</h1>
            <p>Sign in to change what visitors find in the forest.</p>
            {setup ? <p className="notice" role="status">{setup}</p> : <SignIn onDone={enter} focus={window.matchMedia('(pointer: fine)').matches} />}
            <a className="gate__back" href="/"><FiArrowLeft aria-hidden="true" /> Back to the portfolio</a>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
export default Entrance;
