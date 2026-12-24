import { useMemo, useState } from 'react';
import { FiCopy, FiTrash2 } from 'react-icons/fi';
import { DOCUMENTS, KINDS } from '../../../shared/schema.js';
import { api } from '../api';
import Dialog, { Confirm } from '../Dialog';
import { Grid, Picker, Uploader } from '../Images';
import { lookup, size, useAdmin, when } from '../state';

function Details({ image, onClose }) {
  const { reload, say } = useAdmin(); const [name, setName] = useState(image.name); const [error, setError] = useState(''); const [removing, setRemoving] = useState(false); const [busy, setBusy] = useState(false);
  const rename = async (event) => { event.preventDefault(); try { await api('PUT', `media/${image.id}`, { name }); await reload(); say('Image renamed.'); onClose(); } catch (e) { setError(e.message); } };
  const remove = async () => { setBusy(true); try { await api('DELETE', `media/${image.id}`); await reload(); say('Image deleted.'); onClose(); } catch (e) { setError(e.message); setRemoving(false); setBusy(false); } };
  if (removing) return <Confirm title={`Delete ${image.name}?`} action="Delete image" busy={busy} onConfirm={remove} onClose={() => setRemoving(false)}><p>It is removed from Cloudinary for good. Images that the site still uses cannot be deleted.</p></Confirm>;
  return (
    <Dialog title={image.name} onClose={onClose} wide>
      <img className="fullpic" src={image.full} alt={image.name} />
      <dl className="specs"><div><dt>Size</dt><dd>{image.width} × {image.height}</dd></div><div><dt>Format</dt><dd>{image.format.toUpperCase()}</dd></div><div><dt>File</dt><dd>{size(image.bytes)}</dd></div><div><dt>Added</dt><dd>{when(image.createdAt)}</dd></div></dl>
      <form className="inline" onSubmit={rename}><label className="field"><span className="field__label">Name</span><input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} /></label><button className="btn" disabled={!name.trim() || name === image.name}>Rename</button></form>
      {error && <p className="notice" role="alert">{error}</p>}
      <footer><button type="button" className="btn" onClick={() => navigator.clipboard.writeText(image.full).then(() => say('Address copied.'), () => setError('Your browser blocked copying.'))}><FiCopy aria-hidden="true" /> Copy address</button><button type="button" className="btn" onClick={() => setRemoving(true)}><FiTrash2 aria-hidden="true" /> Delete</button></footer>
    </Dialog>
  );
}

function Media() {
  const { state, reload, say } = useAdmin(); const [search, setSearch] = useState(''); const [open, setOpen] = useState(null); const [slot, setSlot] = useState(null);
  const slots = useMemo(() => {
    const { documents, entries } = state.draft;
    return [
      ...Object.entries(DOCUMENTS).flatMap(([section, d]) => d.fields.filter((f) => f.type === 'image').map((f) => ({ id: `${section}-${f.name}`, label: f.label, reference: documents[section][f.name], save: (r) => api('PUT', `documents/${section}`, { data: { ...documents[section], [f.name]: r } }) }))),
      ...Object.entries(KINDS).filter(([, d]) => d.image).flatMap(([kind, d]) => entries[kind].filter((e) => kind !== 'project' || e.data.placement === 'island' || e.data.image).map((e) => ({ id: e.id, label: d.name(e.data), reference: e.data[d.image], save: (r) => api('PUT', `entries/${kind}/${e.id}`, { data: { ...e.data, [d.image]: r } }) }))),
    ];
  }, [state.draft]);
  const usage = new Set([...slots.map((s) => s.reference), ...state.inUse]);
  const found = state.media.filter((m) => `${m.name} ${m.format}`.toLowerCase().includes(search.trim().toLowerCase()));
  const replace = async (reference) => { await slot.save(reference); await reload(); say(`${slot.label} has a new image in the draft. Publish to show it.`); };
  return (
    <>
      <h1>Images & media</h1>
      <Uploader onUploaded={(m) => say(`${m.name} uploaded.`)} />
      <section className="block"><h2>On the site</h2><ul className="slots">{slots.map((s) => { const image = lookup(s.reference, state.media); return <li key={s.id}>{image ? <img src={image.thumb} alt="" loading="lazy" /> : <span className="slots__none">No image</span>}<span>{s.label}</span><button type="button" className="btn btn--small" onClick={() => setSlot(s)} aria-label={`Replace the image for ${s.label}`}>Replace</button></li>; })}</ul></section>
      <section className="block"><div className="headline"><h2>Library</h2>{state.media.length > 0 && <input className="search" type="search" placeholder="Search images" aria-label="Search images" value={search} onChange={(e) => setSearch(e.target.value)} />}</div>
        {!state.media.length ? <p className="empty">Your uploads appear here.</p> : found.length ? <Grid images={found} onPick={setOpen} usage={usage} /> : <p className="quiet">No image matches “{search}”.</p>}
      </section>
      {slot && <Picker title={`Replace: ${slot.label}`} current={slot.reference} onConfirm={replace} onClose={() => setSlot(null)} />}
      {open && <Details image={open} onClose={() => setOpen(null)} />}
    </>
  );
}
export default Media;
