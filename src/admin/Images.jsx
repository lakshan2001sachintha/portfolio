import { useRef, useState } from 'react';
import { FiArrowRight, FiImage, FiUploadCloud } from 'react-icons/fi';
import { ACCEPT, upload } from './api';
import Dialog from './Dialog';
import { lookup, originals, size, useAdmin } from './state';

/** Drop zone with one progress line per file. */
export function Uploader({ onUploaded, multiple = true }) {
  const { state, addMedia } = useAdmin(); const input = useRef(null); const [over, setOver] = useState(false); const [jobs, setJobs] = useState([]);
  const start = async (files) => {
    for (const file of [...files].slice(0, multiple ? 12 : 1)) {
      const id = `${file.name}${performance.now()}${Math.random()}`; const patch = (change) => setJobs((all) => all.map((j) => (j.id === id ? { ...j, ...change } : j)));
      setJobs((all) => [...all.filter((j) => !j.error), { id, name: file.name, done: 0 }]);
      try { const image = await upload(file, (done) => patch({ done })); addMedia(image); setJobs((all) => all.filter((j) => j.id !== id)); onUploaded?.(image); } catch (e) { patch({ error: e.message }); }
    }
  };
  if (!state.uploads) return <p className="notice">Uploads need Cloudinary. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the server.</p>;
  return (
    <div>
      <button type="button" className={`drop ${over ? 'is-over' : ''}`} onClick={() => input.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); start(e.dataTransfer.files); }}>
        <FiUploadCloud aria-hidden="true" /><span><strong>Drop {multiple ? 'images' : 'an image'} here</strong> or choose from your device</span><small>JPG, PNG, WebP or AVIF, up to 10 MB</small>
      </button>
      <input ref={input} type="file" accept={ACCEPT} multiple={multiple} hidden onChange={(e) => { start(e.target.files); e.target.value = ''; }} />
      <ul className="jobs" aria-live="polite">
        {jobs.map((job) => <li key={job.id} className={job.error ? 'is-bad' : ''}>{job.error ? job.error : <><span>{job.name}</span><progress value={job.done} max="1" aria-label={`Uploading ${job.name}`} /><span>{job.done < 1 ? `${Math.round(job.done * 100)}%` : 'Checking…'}</span></>}</li>)}
      </ul>
    </div>
  );
}

export function Grid({ images, chosen, onPick, usage }) {
  return (
    <ul className="grid">
      {images.map((image) => (
        <li key={image.reference}>
          <button type="button" aria-pressed={chosen === undefined ? undefined : chosen === image.reference} onClick={() => onPick(image)}>
            <img src={image.thumb} alt="" loading="lazy" />
            <span className="grid__name">{image.name}</span>
            <small>{image.builtin ? 'Came with the site' : `${image.width} × ${image.height}, ${image.format.toUpperCase()}`}{usage?.has(image.reference) && ' · in use'}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Pick or upload, compare with the current picture, then confirm. */
export function Picker({ current, title, onConfirm, onClose }) {
  const { state } = useAdmin(); const [next, setNext] = useState(null); const [search, setSearch] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const now = lookup(current, state.media); const all = [...state.media, ...originals].filter((m) => m.name.toLowerCase().includes(search.trim().toLowerCase()));
  const confirm = async () => { setBusy(true); setError(''); try { await onConfirm(next.reference); onClose(); } catch (e) { setError(e.message); setBusy(false); } };
  if (next) {
    return (
      <Dialog title={title} onClose={onClose} wide>
        <div className="compare">
          <figure>{now ? <img src={now.full} alt="" /> : <div className="compare__none"><FiImage aria-hidden="true" /></div>}<figcaption>Now</figcaption></figure>
          <FiArrowRight aria-hidden="true" />
          <figure><img src={next.full} alt={next.name} /><figcaption>New: {next.name}{!next.builtin && ` (${next.width} × ${next.height}, ${size(next.bytes)})`}</figcaption></figure>
        </div>
        <p className="quiet">The frame on the page stays the same size. The old image stays in your library.</p>
        {error && <p className="notice" role="alert">{error}</p>}
        <footer><button type="button" className="btn" onClick={() => setNext(null)}>Choose another</button><button type="button" className="btn btn--fire" disabled={busy} onClick={confirm}>Use this image</button></footer>
      </Dialog>
    );
  }
  return (
    <Dialog title={title} onClose={onClose} wide>
      <Uploader multiple={false} onUploaded={setNext} />
      <input className="search" type="search" placeholder="Search images" aria-label="Search images" value={search} onChange={(e) => setSearch(e.target.value)} />
      {all.length ? <Grid images={all} chosen={current} onPick={setNext} /> : <p className="quiet">No image matches “{search}”.</p>}
    </Dialog>
  );
}
