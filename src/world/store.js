import { useSyncExternalStore } from 'react';

// Shared between the page and the 3D world. `rig` is read every frame and
// never triggers a render; `state` is for choices the interface shows.
export const rig = { t: 0, goal: 0, signal: 0, pointer: { x: 0, y: 0, active: false }, arrival: 1 };

let state = { skill: 'React & TanStack', certificate: 0, ready: false, failed: false };
const listeners = new Set();

export const getState = () => state;
export function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}
const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const useStore = (select) => useSyncExternalStore(subscribe, () => select(state));
