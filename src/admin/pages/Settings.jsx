import { useEffect, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { api } from '../api';
import { Confirm } from '../Dialog';
import { useAdmin, when } from '../state';

export function Versions() {
  const { state, reload, refresh, say } = useAdmin(); const [versions, setVersions] = useState(null); const [chosen, setChosen] = useState(null); const [status, setStatus] = useState({});
  useEffect(() => { api('GET', 'publications').then(setVersions).catch(() => setVersions([])); }, [state.publishedAt]);
  const restore = async () => { setStatus({ busy: true }); try { await api('POST', `publications/${chosen.id}/restore`); await reload(); say(`Version ${chosen.id} is in the draft. Publish to make it live.`); setChosen(null); refresh(); } catch (e) { setStatus({ error: e.message }); } };
  return (
    <section className="block"><h2>Published versions</h2>
      {!versions ? <p className="quiet">Loading…</p> : !versions.length ? <p className="quiet">Nothing published from here yet. Visitors see the site’s original content.</p> : (
        <ul className="rows">{versions.map((v, i) => <li key={v.id}><span><strong>Version {v.id}</strong><small>{when(v.published_at)}</small></span>{i === 0 ? <em>Live</em> : <button type="button" className="btn btn--small" onClick={() => { setStatus({}); setChosen(v); }}>Restore</button>}</li>)}</ul>
      )}
      {chosen && <Confirm title={`Restore version ${chosen.id}?`} action="Restore to draft" onConfirm={restore} onClose={() => setChosen(null)} {...status}><p>Your current draft is replaced with this version. The live site does not change until you publish.</p></Confirm>}
    </section>
  );
}

export function Password() {
  const { say } = useAdmin(); const [errors, setErrors] = useState({}); const [failed, setFailed] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); const form = event.currentTarget; const data = Object.fromEntries(new FormData(form)); setErrors({}); setFailed('');
    if (data.next !== data.again) { setErrors({ again: 'The two new passwords are different.' }); return; }
    setBusy(true); try { await api('POST', 'password', { current: data.current, next: data.next }); form.reset(); say('Password changed. Other devices were signed out.'); } catch (e) { if (e.errors) setErrors(e.errors); else setFailed(e.message); } setBusy(false);
  };
  const row = (name, label, complete) => <label className="field"><span className="field__label">{label}</span><input type="password" name={name} autoComplete={complete} required aria-invalid={Boolean(errors[name])} />{errors[name] && <span className="field__error">{errors[name]}</span>}</label>;
  return <section className="block"><h2>Password</h2><form className="slab slab--form form" onSubmit={submit}>{row('current', 'Current password', 'current-password')}{row('next', 'New password, 12 characters or more', 'new-password')}{row('again', 'New password again', 'new-password')}<footer>{failed && <p className="field__error" role="alert">{failed}</p>}<button className="btn btn--fire" disabled={busy}>Change password</button></footer></form></section>;
}

export function Data() {
  const { say } = useAdmin();
  const save = async () => { try { const data = await api('GET', 'export'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); link.download = `portfolio-${new Date().toISOString().slice(0, 10)}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); } catch (e) { say(e.message); } };
  return <section className="block"><h2>Backup</h2><p className="quiet">Everything you have written, plus the list of uploaded images, as one file.</p><button type="button" className="btn" onClick={save}><FiDownload aria-hidden="true" /> Download backup</button></section>;
}
