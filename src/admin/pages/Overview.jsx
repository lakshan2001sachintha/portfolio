import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiCheck, FiImage, FiPlus } from 'react-icons/fi';
import Scene from '../Scene';
import { ago, describe, href, NAMES, useAdmin } from '../state';

const plural = (n, one, many = `${one}s`) => (n === 1 ? one : many);

function Technologies() {
  const { entries } = useAdmin().state.draft; const count = new Map();
  [...entries.project, ...entries.experience].filter((e) => e.visible).forEach((e) => new Set(e.data.stack).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
  const rows = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 7); const top = rows[0]?.[1] ?? 1;
  if (!rows.length) return <p className="quiet">Add technologies to your projects to see them compared here.</p>;
  return <table className="bars"><caption>Visible projects and positions using each technology</caption><tbody>{rows.map(([name, n], i) => <tr key={name} title={`${name}: ${n}`}><th scope="row">{name}</th><td><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.25 + i * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }} style={{ width: `calc((100% - 2rem) * ${n / top})` }} /><span>{n}</span></td></tr>)}</tbody></table>;
}

function Overview() {
  const { state, publish } = useAdmin(); const { entries } = state.draft;
  const tiles = [['Projects', entries.project, 'project'], ['Skills', entries.skill, 'skill'], ['Certifications', entries.certification, 'certification'], ['Experience', entries.experience, 'experience'], ['Images', state.media, 'media']];
  const waiting = state.changed.length;
  return (
    <>
      <section className="summit">
        <Scene compact />
        <div>
          <h1>{state.problems.length ? `${state.problems.length} ${plural(state.problems.length, 'thing needs', 'things need')} fixing` : waiting ? 'Ready to publish' : 'All quiet'}</h1>
          <p>{state.problems.length ? 'Your draft is saved, but it can’t go live yet.' : waiting ? `Changes in ${state.changed.map((s) => NAMES[s]).join(', ')} are waiting.` : state.publishedAt ? `The site matches your draft. Last published ${ago(state.publishedAt)}.` : 'The site shows its original content.'}</p>
          <div className="actions">{(waiting > 0 || state.problems.length > 0) && <button type="button" className="btn btn--fire" onClick={publish}>Review and publish</button>}<a className="btn" href="/" target="_blank" rel="noopener">Open the site <FiArrowUpRight aria-hidden="true" /></a></div>
        </div>
      </section>
      <ul className="tiles">
        {tiles.map(([label, list, section], i) => { const hidden = section === 'media' ? 0 : list.filter((e) => !e.visible).length; return (
          <motion.li key={label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.05, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}><Link to={href(section)}><strong>{list.length}</strong><span>{label}</span><small>{section === 'media' ? 'in your library' : hidden ? `${hidden} hidden` : 'all shown'}</small></Link></motion.li>); })}
      </ul>
      <div className="columns">
        <section><h2>Technologies in your work</h2><Technologies /></section>
        <section><h2>Content status</h2>
          <ul className="status">{Object.keys(NAMES).filter((s) => s !== 'media').map((s) => { const bad = state.problems.filter((p) => p.section === s).length; const changed = state.changed.includes(s); return <li key={s}><Link to={href(s)}>{NAMES[s]}</Link><span className={bad ? 'is-bad' : changed ? 'is-changed' : ''}>{bad ? `${bad} to fix` : changed ? 'Not published yet' : <><FiCheck aria-hidden="true" /> Live</>}</span></li>; })}</ul>
        </section>
        <section><h2>Recent activity</h2><ul className="recent">{state.activity.slice(0, 7).map((a) => <li key={a.id}><span>{describe(a)}</span><small>{ago(a.at)}</small></li>)}</ul><Link className="link" to="/admin/dashboard/activity">See everything</Link></section>
        <section><h2>Quick actions</h2><div className="quick"><Link className="btn" to={href('project')}><FiPlus aria-hidden="true" /> Projects</Link><Link className="btn" to={href('certification')}><FiPlus aria-hidden="true" /> Certificates</Link><Link className="btn" to={href('media')}><FiImage aria-hidden="true" /> Replace an image</Link><Link className="btn" to={href('about')}>Edit your introduction</Link></div></section>
      </div>
    </>
  );
}
export default Overview;
