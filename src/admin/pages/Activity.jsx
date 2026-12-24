import { useEffect, useState } from 'react';
import { api } from '../api';
import { describe, NAMES, when } from '../state';

function Activity() {
  const [rows, setRows] = useState(null); const [more, setMore] = useState(false); const [error, setError] = useState('');
  const load = async (before) => { try { const next = await api('GET', `activity${before ? `?before=${before}` : ''}`); setRows((all) => (before ? [...all, ...next] : next)); setMore(next.length === 40); setError(''); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  return (
    <><h1>Activity log</h1>{error && <p className="notice" role="alert">{error}</p>}
      {rows && <ul className="rows rows--log">{rows.map((a) => <li key={a.id}><span><strong>{describe(a)}</strong><small>{[NAMES[a.section], a.actor === 'unknown' ? 'someone with a wrong email or password' : a.actor].filter(Boolean).join(' · ')}</small></span><time dateTime={a.at}>{when(a.at)}</time></li>)}</ul>}
      {more && <button type="button" className="btn" onClick={() => load(rows.at(-1).id)}>Show older</button>}
    </>
  );
}
export default Activity;
