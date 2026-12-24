import { useId, useState } from 'react';
import { FiImage, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { validate } from '../../shared/schema.js';
import { icons } from '../content';
import { Picker } from './Images';
import { lookup, SWATCHES, useAdmin } from './state';

function Tags({ id, value, onChange, field }) {
  const [text, setText] = useState('');
  const add = () => { const parts = text.split(',').map((t) => t.trim()).filter(Boolean); if (parts.length) onChange([...new Set([...value, ...parts])]); setText(''); };
  return (
    <div className="tags">
      {value.map((tag) => <span key={tag}>{tag}<button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Remove ${tag}`}><FiX /></button></span>)}
      <input id={id} value={text} placeholder={value.length ? 'Add another' : 'Type one and press Enter'} onChange={(e) => setText(e.target.value)} onBlur={add} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } if (e.key === 'Backspace' && !text) onChange(value.slice(0, -1)); }} disabled={value.length >= field.max} />
    </div>
  );
}

function Pairs({ value, onChange, field }) {
  const [a, b] = field.keys; const set = (i, key, v) => onChange(value.map((row, k) => (k === i ? { ...row, [key]: v } : row)));
  return (
    <div className="pairs">
      {value.map((row, i) => (
        <div key={i}>
          <input value={row[a]} onChange={(e) => set(i, a, e.target.value)} aria-label={`${field.names[0]} ${i + 1}`} placeholder={field.names[0]} />
          <input value={row[b]} onChange={(e) => set(i, b, e.target.value)} aria-label={`${field.names[1]} ${i + 1}`} placeholder={field.urls ? 'https://' : field.names[1]} type={field.urls ? 'url' : 'text'} />
          <button type="button" className="icon" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label={`Remove ${row[a] || 'row'}`}><FiTrash2 /></button>
        </div>
      ))}
      {value.length < field.max && <button type="button" className="btn btn--small" onClick={() => onChange([...value, { [a]: '', [b]: '' }])}><FiPlus aria-hidden="true" /> Add</button>}
    </div>
  );
}

function ImageField({ value, onChange, field }) {
  const { state } = useAdmin(); const [open, setOpen] = useState(false); const image = lookup(value, state.media);
  return (
    <div className="imagefield">
      {image ? <img src={image.thumb} alt={image.name} /> : <div className="imagefield__none"><FiImage aria-hidden="true" /></div>}
      <button type="button" className="btn btn--small" onClick={() => setOpen(true)}>{image ? 'Replace' : 'Choose an image'}</button>
      {open && <Picker current={value} title={field.label} onConfirm={onChange} onClose={() => setOpen(false)} />}
    </div>
  );
}

function Field({ field, value, error, onChange }) {
  const id = useId(); const described = error ? `${id}-error` : field.hint ? `${id}-hint` : undefined;
  const common = { id, 'aria-invalid': Boolean(error), 'aria-describedby': described, onChange: (e) => onChange(e.target.value) };
  const group = ['pairs', 'image', 'color'].includes(field.type); const Icon = field.name === 'icon' && icons[value];
  return (
    <div className={`field field--${field.type}`} role={group ? 'group' : undefined} aria-labelledby={group ? `${id}-label` : undefined}>
      <label id={`${id}-label`} className="field__label" htmlFor={group ? undefined : id}>{field.label}{!field.required && !['pairs', 'tags', 'image'].includes(field.type) && <small> optional</small>}</label>
      {field.type === 'area' && <textarea {...common} value={value} rows={field.max > 300 ? 5 : 3} />}
      {['text', 'url', 'email'].includes(field.type) && <input {...common} value={value} type={field.type} placeholder={field.type === 'url' ? 'https://' : undefined} />}
      {field.type === 'select' && <span className="select">{Icon && <Icon aria-hidden="true" />}<select {...common} value={value}>{Object.entries(field.options).map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select></span>}
      {field.type === 'color' && <div className="swatches">{SWATCHES.map((c) => <button key={c} type="button" style={{ background: c }} aria-label={c} aria-pressed={value === c} onClick={() => onChange(c)} />)}<input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#2fd6ff'} onChange={(e) => onChange(e.target.value)} aria-label="Another colour" /></div>}
      {field.type === 'tags' && <Tags id={id} field={field} value={value} onChange={onChange} />}
      {field.type === 'pairs' && <Pairs field={field} value={value} onChange={onChange} />}
      {field.type === 'image' && <ImageField field={field} value={value} onChange={onChange} />}
      {error ? <p id={`${id}-error`} className="field__error">{error}</p> : field.hint && <p id={`${id}-hint`} className="field__hint">{field.hint}</p>}
    </div>
  );
}

/** Builds a form from the shared field list and shows errors beside each field. */
function Form({ fields, initial, onSave, onCancel, onDirty, label = 'Save draft' }) {
  const [data, setData] = useState(initial); const [saved, setSaved] = useState(initial); const [errors, setErrors] = useState({}); const [failed, setFailed] = useState(''); const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(data) !== JSON.stringify(saved);
  const change = (name, value) => { const next = { ...data, [name]: value }; setData(next); setErrors((e) => ({ ...e, [name]: undefined })); onDirty?.(JSON.stringify(next) !== JSON.stringify(saved)); };
  const submit = async (event) => {
    event.preventDefault(); event.stopPropagation(); const form = event.currentTarget; const show = (bad) => { setErrors(bad); requestAnimationFrame(() => form.querySelector('[aria-invalid="true"], .field__error')?.scrollIntoView({ block: 'center' })); };
    const result = validate(fields, data); if (!result.ok) { show(result.errors); return; }
    setBusy(true); setFailed('');
    try { await onSave(result.data); setSaved(result.data); setData(result.data); setErrors({}); onDirty?.(false); } catch (e) { if (e.errors) show(e.errors); if (e.status !== 401) setFailed(e.message); }
    setBusy(false);
  };
  return (
    <form className="form" onSubmit={submit} noValidate>
      {fields.map((field) => <Field key={field.name} field={field} value={data[field.name]} error={errors[field.name]} onChange={(v) => change(field.name, v)} />)}
      <footer className={dirty ? 'is-dirty' : ''}>
        {failed && <p className="field__error" role="alert">{failed}</p>}
        <button type="button" className="btn" disabled={!onCancel && !dirty} onClick={() => { if (onCancel) onCancel(); else { setData(saved); setErrors({}); setFailed(''); onDirty?.(false); } }}>Cancel</button>
        <button className="btn btn--fire" disabled={busy || !dirty}>{busy ? 'Saving…' : label}</button>
      </footer>
    </form>
  );
}
export default Form;
