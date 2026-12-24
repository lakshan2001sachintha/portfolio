import assert from 'node:assert/strict';
import test from 'node:test';
import * as defaults from '../shared/defaults.js';
import { compose, problems } from '../shared/compose.js';
import { DOCUMENTS, isUrl, KINDS, validate } from '../shared/schema.js';
import { sign } from '../server/cloudinary.js';

test('the built-in content passes its own rules', () => {
  for (const [k, d] of Object.entries(DOCUMENTS)) { const r = validate(d.fields, defaults.documents[k]); assert.deepEqual(r.errors, {}); assert.deepEqual(r.data, defaults.documents[k]); }
  for (const [k, d] of Object.entries(KINDS)) for (const e of defaults.entries[k]) { const r = validate(d.fields, e.data); assert.deepEqual(r.errors, {}); assert.deepEqual(r.data, e.data); }
  assert.deepEqual(problems(defaults), []);
});
test('a fifth island project joins the list below instead of vanishing', () => {
  const draft = structuredClone({ documents: defaults.documents, entries: defaults.entries });
  draft.entries.project.splice(1, 0, { visible: true, data: { ...draft.entries.project[0].data, title: 'New' } }); draft.entries.project[0].visible = false;
  let page = compose(draft); assert.deepEqual(page.projects.map((p) => p.title), ['New', 'Books', 'Recipe Generator', 'Visit Sri Lanka']);
  draft.entries.project[0].visible = true; page = compose(draft); assert.equal(page.projects.length, 4); assert.equal(page.further[0].title, 'Visit Sri Lanka');
});
test('addresses are limited to web links', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', '//evil.com', 'https://user@evil.com', 'nope', 'https://localhost']) assert.equal(isUrl(bad), false, bad);
  assert.equal(isUrl('https://github.com/a'), true);
});
test('signatures follow the documented Cloudinary example', () => {
  assert.equal(sign({ timestamp: 1315060510, public_id: 'sample_image', eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop' }, 'abcd'), 'bfd09f95f331f558cbd1320e67aa8d488770583e');
});
