import { useEffect, useState } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { FiArrowDown, FiArrowUp, FiEye, FiEyeOff, FiMenu, FiPlus, FiTrash2 } from 'react-icons/fi';
import { KINDS } from '../../../shared/schema.js';
import { icons } from '../../content';
import { api } from '../api';
import Dialog, { Confirm } from '../Dialog';
import Form from '../Form';
import { blank, lookup, useAdmin, useUnsaved } from '../state';

function Row({ entry, kind, first, last, onMove, onEdit, onToggle, onDelete, onDrop }) {
  const { state } = useAdmin(); const definition = KINDS[kind]; const controls = useDragControls(); const name = definition.name(entry.data);
  const image = definition.image && lookup(entry.data[definition.image], state.media); const Icon = kind === 'skill' ? icons[entry.data.icon] : null;
  return (
    <Reorder.Item value={entry} as="li" className={entry.visible ? '' : 'is-hidden'} dragListener={false} dragControls={controls} onDragEnd={onDrop}>
      <span className="grip" onPointerDown={(e) => controls.start(e)} aria-hidden="true"><FiMenu /></span>
      {definition.image && <span className="rowpic">{image && <img src={image.thumb} alt="" loading="lazy" />}</span>}
      {Icon && <Icon className="rowicon" aria-hidden="true" />}
      <button type="button" className="rowname" onClick={() => onEdit(entry)}><strong>{name}</strong><small>{[definition.note(entry.data, state.draft.documents), !entry.visible && 'Hidden'].filter(Boolean).join(' · ')}</small></button>
      <span className="rowtools">
        <button type="button" className="icon" disabled={first} onClick={() => onMove(-1)} aria-label={`Move ${name} up`}><FiArrowUp /></button>
        <button type="button" className="icon" disabled={last} onClick={() => onMove(1)} aria-label={`Move ${name} down`}><FiArrowDown /></button>
        <button type="button" className="icon" onClick={() => onToggle(entry)} aria-label={entry.visible ? `Hide ${name}` : `Show ${name}`} title={entry.visible ? 'Shown on the site' : 'Hidden from the site'}>{entry.visible ? <FiEye /> : <FiEyeOff />}</button>
        <button type="button" className="icon" onClick={() => onDelete(entry)} aria-label={`Delete ${name}`}><FiTrash2 /></button>
      </span>
    </Reorder.Item>
  );
}

function List({ kind, note }) {
  const { state, reload, say } = useAdmin(); const definition = KINDS[kind]; const entries = state.draft.entries[kind];
  const [rows, setRows] = useState(entries); const [editing, setEditing] = useState(null); const [removing, setRemoving] = useState(null); const [status, setStatus] = useState({}); const [dirty, setDirty] = useState(false);
  useEffect(() => { setRows(entries); }, [entries]); useUnsaved(dirty);

  const order = async (next) => {
    if (next.every((r, i) => r.id === entries[i]?.id)) return;
    setRows(next); try { await api('PUT', `order/${kind}`, { ids: next.map((r) => r.id) }); await reload(); say('New order saved to the draft.'); } catch (e) { say(e.message); setRows(entries); if (e.status === 409) reload(); }
  };
  const move = (i, by) => { const next = [...rows]; [next[i], next[i + by]] = [next[i + by], next[i]]; order(next); };
  const toggle = async (entry) => { try { await api('PUT', `visibility/${kind}/${entry.id}`, { visible: !entry.visible }); await reload(); say(`${definition.name(entry.data)} will be ${entry.visible ? 'hidden' : 'shown'} when you publish.`); } catch (e) { say(e.message); reload(); } };
  const save = async (data) => { if (editing.id) await api('PUT', `entries/${kind}/${editing.id}`, { data }); else await api('POST', `entries/${kind}`, { data, visible: true }); await reload(); setDirty(false); setEditing(null); say(`${definition.name(data)} saved to the draft.`); };
  const remove = async () => { setStatus({ busy: true }); try { await api('DELETE', `entries/${kind}/${removing.id}`); await reload(); say(`${definition.name(removing.data)} deleted from the draft.`); setRemoving(null); setStatus({}); } catch (e) { setStatus({ error: e.message }); reload(); } };
  const close = () => { if (dirty && !window.confirm('Close without saving your changes?')) return; setDirty(false); setEditing(null); };

  return (
    <>
      <div className="headline"><h1>{definition.title}</h1><button type="button" className="btn btn--fire" onClick={() => setEditing({ data: blank(definition.fields) })}><FiPlus aria-hidden="true" /> Add {definition.one}</button></div>
      {note && <p className="quiet">{note}</p>}
      {rows.length ? (
        <Reorder.Group as="ul" axis="y" values={rows} onReorder={setRows} className="rows rows--edit">
          {rows.map((entry, i) => <Row key={entry.id} entry={entry} kind={kind} first={i === 0} last={i === rows.length - 1} onMove={(by) => move(i, by)} onDrop={() => order(rows)} onEdit={setEditing} onToggle={toggle} onDelete={(e) => { setStatus({}); setRemoving(e); }} />)}
        </Reorder.Group>
      ) : <p className="empty">Nothing here yet. Add the first {definition.one}.</p>}
      {editing && <Dialog side title={editing.id ? definition.name(editing.data) : `New ${definition.one}`} onClose={close}><Form fields={definition.fields} initial={{ ...blank(definition.fields), ...editing.data }} onSave={save} onCancel={close} onDirty={setDirty} /></Dialog>}
      {removing && <Confirm title={`Delete ${definition.name(removing.data)}?`} action="Delete" onConfirm={remove} onClose={() => setRemoving(null)} {...status}><p>It leaves the draft now and the public site when you next publish. To keep it for later, hide it instead.</p></Confirm>}
    </>
  );
}
export default List;
