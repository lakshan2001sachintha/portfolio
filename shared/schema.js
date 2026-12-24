// One description of all editable content. The admin builds its forms from it
// and the server validates against it, so the two can never disagree.

export const LIMITS = { islands: 4, certificates: 8 };
export const GROUPS = [['interfaces', 'Left branch'], ['backend', 'Middle branch'], ['tools', 'Right branch']];

export const ICONS = {
  typescript: 'TypeScript', javascript: 'JavaScript', react: 'React', nextjs: 'Next.js', vue: 'Vue', angular: 'Angular', svelte: 'Svelte',
  tailwind: 'Tailwind CSS', html: 'HTML', css: 'CSS', three: 'Three.js', vite: 'Vite', supabase: 'Supabase', java: 'Java', spring: 'Spring',
  node: 'Node.js', express: 'Express', nest: 'NestJS', python: 'Python', flask: 'Flask', django: 'Django', dotnet: '.NET', php: 'PHP', go: 'Go',
  mongodb: 'MongoDB', postgresql: 'PostgreSQL', mysql: 'MySQL', redis: 'Redis', firebase: 'Firebase', graphql: 'GraphQL',
  figma: 'Figma', photoshop: 'Photoshop', docker: 'Docker', kubernetes: 'Kubernetes', git: 'Git', github: 'GitHub', linux: 'Linux', postman: 'Postman', code: 'Other',
};
export const ISLAND_ART = { paths: 'Tree of paths', books: 'Stone volumes', pitcher: 'Pitcher plant', rock: 'Lion rock and palms' };
export const ARTIFACT_ART = { rings: 'Linked rings', tablet: 'Carved tablet', containers: 'Crystal containers', shell: 'Spiral shell', burst: 'Crystal burst' };

/** Pictures that ship with the site: [label, height / width of the frame]. */
export const BUILTIN = {
  portrait: ['Portrait', 1],
  'project-learnflow': ['LearnFlow', 800 / 1880], 'project-books': ['Books', 914 / 1734],
  'project-recipes': ['Recipe Generator', 930 / 1900], 'project-srilanka': ['Visit Sri Lanka', 935 / 1890],
  'cert-5': ['Multicloud Network Associate', 850 / 1233], 'cert-1': ['Introduction to Linux', 818 / 1484],
  'cert-2': ['Docker for the Absolute Beginner', 874 / 1444], 'cert-3': ['Agile Project Management', 673 / 1021], 'cert-4': ['Postman Essentials', 854 / 1391],
};

const text = (name, label, max, more = {}) => ({ name, label, type: 'text', max, ...more });
const area = (name, label, max, more = {}) => ({ name, label, type: 'area', max, ...more });
const url = (name, label, more = {}) => ({ name, label, type: 'url', max: 500, ...more });
const must = { required: true };

export const DOCUMENTS = {
  about: {
    title: 'About', fields: [
      text('name', 'Name', 40, { ...must, hint: 'Shown letter by letter across the opening scene, one word per line.' }),
      text('role', 'Professional title', 60, { ...must, hint: 'Used in the browser tab, after your name.' }),
      area('intro', 'Introduction', 220, { ...must, hint: 'The line under your name.' }),
      text('heading', 'Section heading', 60, must),
      area('description', 'About description', 600, must),
      { name: 'portrait', label: 'Profile image', type: 'image', use: 'portrait', required: true },
      { name: 'facts', label: 'Quick facts', type: 'pairs', keys: ['label', 'value'], names: ['Label', 'Detail'], max: 8 },
    ],
  },
  contact: {
    title: 'Contact information', fields: [
      { name: 'email', label: 'Email', type: 'email', max: 120, required: true, hint: 'Messages from the contact form are addressed here.' },
      url('linkedin', 'LinkedIn'), url('github', 'GitHub'),
      { name: 'others', label: 'Other links', type: 'pairs', keys: ['label', 'url'], names: ['Name', 'Address'], urls: true, max: 6 },
    ],
  },
  groups: {
    title: 'Skill categories', fields: GROUPS.flatMap(([id, label]) => [text(`${id}Name`, `${label}: name`, 40, must), { name: `${id}Color`, label: `${label}: light`, type: 'color', required: true }]),
  },
  settings: {
    title: 'Portfolio settings', fields: [
      area('description', 'Search description', 300, { ...must, hint: 'Shown by search engines under the page title.' }),
      text('skillsHeading', 'Skills heading', 60, must), text('journeyHeading', 'Journey heading', 60, must),
      text('certificatesHeading', 'Certificates heading', 60, must), text('contactHeading', 'Contact heading', 60, must),
    ],
  },
};

export const KINDS = {
  skill: {
    title: 'Skills', one: 'skill', name: (d) => d.name, note: (d, docs) => docs?.groups?.[`${d.group}Name`] ?? '', fields: [
      text('name', 'Skill', 28, must), { name: 'group', label: 'Category', type: 'select', options: Object.fromEntries(GROUPS), required: true },
      { name: 'icon', label: 'Icon', type: 'select', options: ICONS, required: true }, area('description', 'What you do with it', 140, must),
    ],
  },
  project: {
    title: 'Projects', one: 'project', name: (d) => d.title, note: (d) => (d.placement === 'island' ? 'Island' : 'Further out'), image: 'image', fields: [
      text('title', 'Title', 60, must),
      { name: 'placement', label: 'Place on the site', type: 'select', options: { island: 'Floating island', further: 'Further out list' }, required: true, hint: `The first ${LIMITS.islands} visible island projects get an island. Any others join the list below them.` },
      text('tagline', 'Island caption', 80), area('description', 'Description', 320),
      { name: 'stack', label: 'Technologies', type: 'tags', max: 10 }, { name: 'image', label: 'Screenshot', type: 'image', use: 'project' },
      url('demo', 'Live demo'), url('code', 'Source code'),
      { name: 'art', label: 'Island structure', type: 'select', options: ISLAND_ART, required: true }, { name: 'color', label: 'Island light', type: 'color', required: true },
    ],
  },
  experience: {
    title: 'Experience', one: 'position', name: (d) => d.role, note: (d) => d.place, fields: [
      text('role', 'Position', 70, must), text('place', 'Company', 80, must), text('from', 'Started', 24, { ...must, hint: 'For example Aug 2026' }), text('to', 'Ended', 24, { hint: 'Leave empty if this is current' }),
      area('text', 'Description', 320, must), { name: 'stack', label: 'Technologies', type: 'tags', max: 10 },
    ],
  },
  certification: {
    title: 'Certifications', one: 'certificate', name: (d) => d.title, note: (d) => d.issuer, image: 'image', fields: [
      text('title', 'Credential name', 70, must), text('issuer', 'Issuer', 60, must), text('date', 'Issue date', 24, { hint: 'For example November 2025' }), url('link', 'Credential address'),
      { name: 'image', label: 'Certificate image', type: 'image', use: 'certificate' },
      { name: 'art', label: 'Artifact', type: 'select', options: ARTIFACT_ART, required: true }, text('form', 'Artifact caption', 80),
    ],
  },
  education: {
    title: 'Education', one: 'qualification', name: (d) => d.role, note: (d) => d.place, fields: [
      text('role', 'Qualification', 80, must), text('place', 'Institution', 80, must), text('from', 'Started', 24, must), text('to', 'Finished', 24, { hint: 'Leave empty if you are still studying' }), area('text', 'Description', 320, must),
    ],
  },
};

// control characters have no place in any of these fields
// eslint-disable-next-line no-control-regex
const clean = (value) => (typeof value === 'string' ? value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim() : '');
export const isUrl = (value) => { try { const u = new URL(value); return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') && !u.username; } catch { return false; } };
export const isEmail = (value) => /^[^\s@<>"'?&]+@[^\s@<>"'?&]+\.[^\s@<>"'?&]+$/.test(value);
const IMAGE = /^(builtin:[a-z0-9-]{1,40}|media:[0-9a-f-]{36})$/;

/** Keeps only known fields. Returns the cleaned data and one message per bad field. */
export function validate(fields, input) {
  const data = {}; const errors = {}; const source = input && typeof input === 'object' ? input : {};
  for (const f of fields) {
    const raw = source[f.name]; let value;
    if (f.type === 'tags') {
      value = [...new Set((Array.isArray(raw) ? raw : []).map(clean).filter(Boolean))];
      if (value.length > f.max) errors[f.name] = `Use ${f.max} at most.`; else if (value.some((v) => v.length > 30)) errors[f.name] = 'Keep each one under 30 characters.';
    } else if (f.type === 'pairs') {
      value = (Array.isArray(raw) ? raw : []).map((row) => Object.fromEntries(f.keys.map((k) => [k, clean(row?.[k])]))).filter((row) => f.keys.some((k) => row[k]));
      if (value.length > f.max) errors[f.name] = `Use ${f.max} at most.`;
      else if (value.some((row) => f.keys.some((k) => !row[k]))) errors[f.name] = 'Fill in both parts of every row, or remove it.';
      else if (value.some((row) => row[f.keys[0]].length > 30 || row[f.keys[1]].length > (f.urls ? 500 : 140))) errors[f.name] = 'One of these is too long.';
      else if (f.urls && value.some((row) => !isUrl(row.url))) errors[f.name] = 'Every address must start with https://';
    } else {
      value = clean(raw);
      if (!value) { if (f.required) errors[f.name] = 'This is needed.'; } else if (f.max && value.length > f.max) errors[f.name] = `Keep this under ${f.max} characters.`;
      else if (f.type === 'url' && !isUrl(value)) errors[f.name] = 'Enter a full address starting with https://';
      else if (f.type === 'email' && !isEmail(value)) errors[f.name] = 'Enter a valid email address.';
      else if (f.type === 'color' && !/^#[0-9a-f]{6}$/i.test(value)) errors[f.name] = 'Pick a colour.';
      else if (f.type === 'select' && !Object.hasOwn(f.options, value)) errors[f.name] = 'Pick one of the options.';
      else if (f.type === 'image' && !(IMAGE.test(value) && (!value.startsWith('builtin:') || Object.hasOwn(BUILTIN, value.slice(8))))) errors[f.name] = 'Pick an image from the library.';
    }
    data[f.name] = value;
  }
  return { data, errors, ok: Object.keys(errors).length === 0 };
}
