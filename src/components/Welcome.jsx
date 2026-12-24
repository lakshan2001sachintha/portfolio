import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiVolume2 } from 'react-icons/fi';

/** Browsers allow sound only after a click or key press. This asks for it. */
function Welcome({ onEnter }) {
  const dialog = useRef(null);
  useEffect(() => { const node = dialog.current; node.showModal(); return () => node.close(); }, []);

  return (
    <motion.dialog
      ref={dialog} className="welcome" aria-labelledby="welcome-title" onClick={() => onEnter(true)} onCancel={(e) => { e.preventDefault(); onEnter(false); }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
    >
      <h2 id="welcome-title">Step into the forest</h2>
      <p className="lead">It has its own music.</p>
      <div className="actions">
        <button type="button" className="button button--main" autoFocus>Enter with sound <FiVolume2 aria-hidden="true" /></button>
        <button type="button" className="button" onClick={(e) => { e.stopPropagation(); onEnter(false); }}>Enter without sound</button>
      </div>
    </motion.dialog>
  );
}

export default Welcome;
