import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiActivity, FiAward, FiBookOpen, FiBriefcase, FiChevronsLeft, FiEye, FiGrid, FiImage, FiLayers, FiLogOut, FiMail, FiMenu, FiSettings, FiTool, FiUser, FiX } from 'react-icons/fi';
import { api, whenExpired } from './api';
import Dialog, { Confirm } from './Dialog';
import SignIn from './SignIn';
import { Admin, ago, href, NAMES, useAdmin } from './state';

const LINKS = [
  ['', 'Overview', FiGrid], ['about', 'About', FiUser], ['skills', 'Skills', FiTool], ['projects', 'Projects', FiLayers], ['experience', 'Experience', FiBriefcase], ['certifications', 'Certifications', FiAward], ['education', 'Education', FiBookOpen],
  ['media', 'Images & media', FiImage], ['contact', 'Contact', FiMail], ['settings', 'Settings', FiSettings], ['activity', 'Activity log', FiActivity],
];
const stored = () => { try { return localStorage.getItem('admin-sidebar') === 'narrow'; } catch { return false; } };

function Publish({ onClose }) {
  const { state, reload, say } = useAdmin(); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const publish = async () => { setBusy(true); setError(''); try { await api('POST', 'publish'); await reload(); say('Published. Visitors see it now.'); onClose(); } catch (e) { setError(e.message); setBusy(false); reload(); } };
  const blocked = state.problems.length > 0;
  return (
    <Dialog title="Publish changes" onClose={onClose}>
      {blocked ? (
        <div className="stackup"><p>Fix these first, so nothing half finished goes live:</p><ul className="issues">{state.problems.map((p, i) => <li key={i}><Link to={href(p.section)} onClick={onClose}>{p.message}</Link></li>)}</ul></div>
      ) : (
        <div className="stackup"><p>These sections will change on the public site:</p><ul className="plainlist">{state.changed.map((s) => <li key={s}>{NAMES[s]}</li>)}</ul></div>
      )}
      {error && <p className="notice" role="alert">{error}</p>}
      <footer><Link className="btn" to="/admin/dashboard/preview" onClick={onClose}>Preview first</Link><button type="button" className="btn btn--fire" disabled={busy || blocked} onClick={publish}>{busy ? 'Publishing…' : 'Publish'}</button></footer>
    </Dialog>
  );
}
function Shell() {
  const [state, setState] = useState(null); const [session, setSession] = useState(null); const [error, setError] = useState(''); const [expired, setExpired] = useState(false); const [toast, setToast] = useState(null);
  const [open, setOpen] = useState(false); const [narrow, setNarrow] = useState(stored); const [dialog, setDialog] = useState(null); const [undo, setUndo] = useState({});
  const [version, setVersion] = useState(0); const navigate = useNavigate(); const location = useLocation();

  const reload = useCallback(async () => { setState(await api('GET', 'state')); }, []);
  const load = useCallback(async () => { try { setSession(await api('GET', 'session')); await reload(); setError(''); } catch (e) { if (e.status !== 401) setError(e.message); } }, [reload]);
  useEffect(() => { let first = true; whenExpired(() => { if (first) navigate('/admin/login', { replace: true }); else setExpired(true); }); load().then(() => { first = false; }); return () => whenExpired(() => {}); }, [load, navigate]);
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => { document.querySelector('.work')?.scrollTo(0, 0); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => { if (!toast) return undefined; const timer = setTimeout(() => setToast(null), 4500); return () => clearTimeout(timer); }, [toast]);

  const say = useCallback((text) => setToast({ text, id: Math.random() }), []);
  const addMedia = useCallback((image) => setState((s) => ({ ...s, media: [image, ...s.media] })), []);
  const value = useMemo(() => ({ state, session, reload, say, addMedia, refresh: () => setVersion((v) => v + 1), publish: () => setDialog('publish') }), [state, session, reload, say, addMedia]);
  const shrink = () => { setNarrow((n) => { try { localStorage.setItem('admin-sidebar', n ? 'wide' : 'narrow'); } catch { /* private mode */ } return !n; }); };
  const leave = async () => { try { await api('POST', 'logout'); navigate('/admin/login', { replace: true }); } catch (e) { say(e.message); } };
  const discard = async () => { setUndo({ busy: true }); try { await api('POST', 'discard'); await reload(); setVersion((v) => v + 1); say('Draft is back to what is live.'); setDialog(null); setUndo({}); } catch (e) { setUndo({ error: e.message }); } };

  if (!state) return <main className="waiting" aria-live="polite">{error ? <><p>{error}</p><button type="button" className="btn btn--fire" onClick={load}>Try again</button></> : <p>Opening the admin…</p>}</main>;
  const waiting = state.changed.length;

  return (
    <Admin.Provider value={value}>
      <div className={`shell ${narrow ? 'is-narrow' : ''} ${open ? 'is-open' : ''}`}>
        <aside className="side" id="side">
          <div className="side__head"><Link to="/admin/dashboard">Portfolio admin</Link><button type="button" className="icon side__close" onClick={() => setOpen(false)} aria-label="Close menu"><FiX /></button></div>
          <nav aria-label="Admin">
            {LINKS.map(([to, label, Icon]) => (
              <NavLink key={to} to={`/admin/dashboard${to && `/${to}`}`} end={!to} title={narrow ? label : undefined}>
                {({ isActive }) => <>{isActive && <motion.i layoutId="side-fire" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}<Icon aria-hidden="true" /><span>{label}</span></>}
              </NavLink>
            ))}
          </nav>
          <div className="side__foot"><button type="button" onClick={leave} title={narrow ? 'Log out' : undefined}><FiLogOut aria-hidden="true" /><span>Log out</span></button><button type="button" className="side__shrink" onClick={shrink} aria-label={narrow ? 'Widen the menu' : 'Narrow the menu'}><FiChevronsLeft aria-hidden="true" /></button></div>
        </aside>
        {open && <button type="button" className="veil" onClick={() => setOpen(false)} aria-label="Close menu" />}
        <div className="work">
          <header className="bar">
            <button type="button" className="icon bar__menu" onClick={() => setOpen(true)} aria-label="Open menu" aria-controls="side" aria-expanded={open}><FiMenu /></button>
            <p className={waiting ? 'is-waiting' : ''}>{waiting ? `${waiting} ${waiting === 1 ? 'section has' : 'sections have'} unpublished changes` : `Live and up to date${state.publishedAt ? `, published ${ago(state.publishedAt)}` : ''}`}</p>
            <div>
              {waiting > 0 && state.publishedAt && <button type="button" className="btn bar__discard" onClick={() => setDialog('discard')}>Discard</button>}
              <Link className="btn" to="/admin/dashboard/preview"><FiEye aria-hidden="true" /> <span>Preview</span></Link>
              <button type="button" className="btn btn--fire" disabled={!waiting} onClick={() => setDialog('publish')}>Publish</button>
            </div>
          </header>
          <motion.main key={`${location.pathname}${version}`} className="page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}><Outlet /></motion.main>
        </div>
        {dialog === 'publish' && <Publish onClose={() => setDialog(null)} />}
        {dialog === 'discard' && <Confirm title="Discard all unpublished changes?" action="Discard changes" onConfirm={discard} busy={undo.busy} error={undo.error} onClose={() => { setDialog(null); setUndo({}); }}><p>The draft goes back to exactly what is live now. Uploaded images stay in your library.</p></Confirm>}
        {expired && <Dialog title="Your session ended" onClose={() => {}} locked><p className="quiet">Sign in again to carry on. Anything you were typing is still here.</p><SignIn focus onDone={() => { setExpired(false); load(); }} /></Dialog>}
        <div className="toasts" role="status"><AnimatePresence>{toast && <motion.p key={toast.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>{toast.text}</motion.p>}</AnimatePresence></div>
      </div>
    </Admin.Provider>
  );
}
export default Shell;
