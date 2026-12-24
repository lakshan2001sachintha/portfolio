// Names of the places along the route, in page order. Kept free of Three.js
// so the page can use them before the 3D code has loaded.
export const STOP_NAMES = [
  'hero', 'about', 'skills', 'project0', 'project1', 'project2', 'project3', 'further',
  'journey0', 'journey1', 'journey2', 'certifications', 'contact',
];
export const zoneOf = (t) => (t < 0.5 ? 'valley' : t < 2.6 ? 'forest' : t < 7.5 ? 'gorge' : t < 11.6 ? 'ruins' : 'lake');
