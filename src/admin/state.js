import { createContext, useContext, useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import { BUILTIN } from '../../shared/schema.js';
import { pictures } from '../pictures';

export const Admin = createContext(null);
export const useAdmin = () => useContext(Admin);

export const NAMES = { about: 'About', contact: 'Contact information', groups: 'Skill categories', settings: 'Portfolio settings', skill: 'Skills', project: 'Projects', experience: 'Experience', certification: 'Certifications', education: 'Education', media: 'Images' };
export const PATHS = { about: 'about', contact: 'contact', groups: 'skills', settings: 'settings', skill: 'skills', project: 'projects', experience: 'experience', certification: 'certifications', education: 'education', media: 'media' };
export const href = (section) => `/admin/dashboard/${PATHS[section] ?? ''}`;

/** Finds the picture behind a reference such as `builtin:portrait` or `media:<id>`. */
export function lookup(reference, media) {
  if (!reference) return null;
  if (reference.startsWith('builtin:')) { const key = reference.slice(8); return { reference, name: BUILTIN[key]?.[0] ?? key, thumb: pictures[key], full: pictures[key], builtin: true }; }
  return media.find((m) => m.reference === reference) ?? null;
}
export const originals = Object.keys(BUILTIN).map((key) => lookup(`builtin:${key}`, []));

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
export function ago(date) {
  const seconds = (new Date(date) - Date.now()) / 1000;
  for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]]) if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  return 'just now';
}
export const when = (date) => new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const size = (bytes) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} kB`);

/** Asks before unsaved work is lost, inside the app and when closing the tab. */
export function useUnsaved(dirty) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => { if (blocker.state === 'blocked') { if (window.confirm('Leave without saving your changes?')) blocker.proceed(); else blocker.reset(); } }, [blocker]);
  useEffect(() => { if (!dirty) return undefined; const stop = (e) => e.preventDefault(); window.addEventListener('beforeunload', stop); return () => window.removeEventListener('beforeunload', stop); }, [dirty]);
}

export const SWATCHES = ['#2fd6ff', '#35e8bd', '#5dffa9', '#b79cff', '#a98bff', '#ffb27a', '#ff9ec4'];
/** An empty record for a new entry. */
export const blank = (fields) => Object.fromEntries(fields.map((f) => [f.name, f.type === 'tags' || f.type === 'pairs' ? [] : f.type === 'select' ? Object.keys(f.options)[0] : f.type === 'color' ? SWATCHES[0] : '']));
export const describe = (a) => { const verb = a.action[0].toUpperCase() + a.action.slice(1); return a.detail ? `${verb} ${a.detail}` : verb; };
