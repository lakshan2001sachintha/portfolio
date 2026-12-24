import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

/** A native modal dialog, so focus stays inside and Escape closes it. */
function Dialog({ title, onClose, children, wide = false, side = false, locked = false }) {
  const ref = useRef(null);
  useEffect(() => { const node = ref.current; node.showModal(); return () => node.close(); }, []);
  return (
    <dialog ref={ref} className={`dialog ${wide ? 'dialog--wide' : ''} ${side ? 'dialog--side' : ''}`} aria-label={title} onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); if (!locked) onClose(); }} onPointerDown={(e) => { if (e.target === ref.current && !locked && !side) onClose(); }}>
      <div className="dialog__body">
        <header><h2>{title}</h2>{!locked && <button type="button" className="icon" onClick={onClose} aria-label="Close"><FiX /></button>}</header>
        {children}
      </div>
    </dialog>
  );
}
export default Dialog;

export function Confirm({ title, children, action, onConfirm, onClose, busy, error }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="stackup">{children}</div>
      {error && <p className="notice" role="alert">{error}</p>}
      <footer><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="button" className="btn btn--fire" disabled={busy} onClick={onConfirm}>{action}</button></footer>
    </Dialog>
  );
}
