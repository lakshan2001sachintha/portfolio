import { ARTIFACT_ART, BUILTIN, GROUPS, ISLAND_ART, LIMITS } from './schema.js';

const TONES = ['#2fd6ff', '#a98bff', '#35e8bd'];

/** Pictures that ship with the site; anything else is resolved by the server. */
export const builtin = (reference) => {
  const key = reference?.startsWith('builtin:') ? reference.slice(8) : null;
  return key && Object.hasOwn(BUILTIN, key) ? { src: reference, ratio: BUILTIN[key][1] } : null;
};

/** Turns the editable draft into exactly what the public page displays. */
export function compose({ documents, entries }, image = builtin) {
  const { about, contact, groups, settings } = documents;
  const shown = (kind) => (entries[kind] ?? []).filter((e) => e.visible).map((e) => e.data);
  const islands = shown('project').filter((p) => p.placement === 'island'); const featured = islands.slice(0, LIMITS.islands);
  const others = shown('project').filter((p) => !featured.includes(p));
  const picture = (reference, use) => image(reference, use) ?? { src: '', ratio: 0.5 };
  return {
    profile: { name: about.name, role: about.role, intro: about.intro, heading: about.heading, description: about.description, portrait: picture(about.portrait, 'portrait').src },
    settings: { ...settings },
    links: { github: contact.github, linkedin: contact.linkedin, email: contact.email, others: contact.others.map(({ label, url }) => ({ label, url })) },
    facts: about.facts.map(({ label, value }) => [label, value]),
    skills: GROUPS.map(([id]) => ({
      name: groups[`${id}Name`], color: groups[`${id}Color`],
      items: shown('skill').filter((s) => s.group === id).map((s) => ({ icon: s.icon, name: s.name, desc: s.description })),
    })).filter((g) => g.items.length),
    projects: featured.map((p) => { const { src, ratio } = picture(p.image, 'project'); return { title: p.title, color: p.color, place: p.tagline, description: p.description, stack: p.stack, image: src, ratio, art: Object.keys(ISLAND_ART).indexOf(p.art), code: p.code, demo: p.demo }; }),
    further: others.map((p) => ({ title: p.title, stack: p.stack.join(', '), href: p.demo || p.code, description: p.description })),
    journey: [...shown('experience'), ...shown('education')].map((e, i) => ({ when: `${e.from} to ${e.to || 'now'}`, role: e.role, place: e.place, color: TONES[i % 3], text: e.text, stack: e.stack ?? [] })),
    certificates: shown('certification').slice(0, LIMITS.certificates).map((c) => { const { src, ratio } = picture(c.image, 'certificate'); return { title: c.title, issuer: c.issuer, date: c.date, form: c.form, image: src, ratio, art: Object.keys(ARTIFACT_ART).indexOf(c.art), link: c.link }; }),
  };
}

/** Reasons the draft may not go live yet: [{ section, message }]. */
export function problems({ documents, entries }, image = builtin) {
  const found = []; const say = (section, message) => found.push({ section, message });
  const shown = (kind) => (entries[kind] ?? []).filter((e) => e.visible).map((e) => e.data);
  if (!image(documents.about.portrait, 'portrait')) say('about', 'The profile image is missing.');
  for (const [kind, what] of [['skill', 'skill'], ['certification', 'certificate']]) if (!shown(kind).length) say(kind, `Show at least one ${what}.`);
  if (!shown('experience').length && !shown('education').length) say('experience', 'Show at least one position or qualification.');
  const names = shown('skill').map((s) => s.name.toLowerCase()); names.filter((n, i) => names.indexOf(n) !== i).forEach((n) => say('skill', `Two visible skills are both called “${n}”.`));
  const projects = shown('project'); const islands = projects.filter((p) => p.placement === 'island');
  if (!islands.length) say('project', 'Show at least one project on an island.');
  projects.forEach((p) => {
    if (!p.description) say('project', `${p.title} has no description.`);
    if (!p.demo && !p.code) say('project', `${p.title} needs a demo or source code address.`);
    if (islands.indexOf(p) >= 0 && islands.indexOf(p) < LIMITS.islands && !image(p.image, 'project')) say('project', `${p.title} has no screenshot.`);
  });
  if (shown('certification').length > LIMITS.certificates) say('certification', `The ruins hold ${LIMITS.certificates} certificates. Hide some.`);
  shown('certification').forEach((c) => { if (!image(c.image, 'certificate')) say('certification', `${c.title} has no image.`); if (!c.link) say('certification', `${c.title} has no credential address.`); });
  return found;
}
