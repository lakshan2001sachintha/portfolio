import { useState } from 'react';
import { FiMonitor, FiRefreshCw, FiSmartphone, FiTablet } from 'react-icons/fi';
import { useAdmin } from '../state';

const SIZES = [['Desktop', FiMonitor, 1440], ['Tablet', FiTablet, 820], ['Phone', FiSmartphone, 390]];
/** The real public page, fed with the draft instead of the published version. */
function Preview() {
  const { state, publish } = useAdmin(); const [size, setSize] = useState(0); const [turn, setTurn] = useState(0); const [box, setBox] = useState(null); const width = SIZES[size][2];
  const measure = (node) => { if (!node) return undefined; const watch = new ResizeObserver(() => setBox({ w: node.clientWidth, h: node.clientHeight })); watch.observe(node); return () => watch.disconnect(); };
  const scale = box ? Math.min(1, box.w / width) : 1; const shown = Math.min(width, box ? Math.max(width, 0) : width);
  return (
    <div className="preview">
      <div className="headline"><h1>Preview</h1>
        <div className="segments" role="group" aria-label="Screen size">{SIZES.map(([name, Icon], i) => <button key={name} type="button" aria-pressed={size === i} onClick={() => setSize(i)}><Icon aria-hidden="true" /> <span>{name}</span></button>)}<button type="button" onClick={() => setTurn((t) => t + 1)}><FiRefreshCw aria-hidden="true" /> <span>Reload</span></button></div>
      </div>
      <p className="quiet">{state.changed.length ? <>This is your saved draft. Visitors don’t see it until you <button type="button" className="link" onClick={publish}>publish</button>.</> : 'This matches what visitors see.'}</p>
      <div className="preview__stage" ref={measure}>{box && <iframe key={turn} title="Draft of the portfolio" src="/?preview" style={{ width: shown, height: box.h / scale, transform: `scale(${scale})`, marginLeft: (box.w - shown * scale) / 2 }} />}</div>
    </div>
  );
}
export default Preview;
