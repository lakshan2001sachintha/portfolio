import { useState } from 'react';
import { DOCUMENTS } from '../../../shared/schema.js';
import { api } from '../api';
import Form from '../Form';
import { useAdmin, useUnsaved } from '../state';
import List from './List';
import { Data, Password, Versions } from './Settings';

function Document({ section, onDirty }) {
  const { state, reload, say } = useAdmin(); const { title, fields } = DOCUMENTS[section];
  const save = async (data) => { await api('PUT', `documents/${section}`, { data }); await reload(); say(`${title} saved to the draft.`); };
  return <Form fields={fields} initial={state.draft.documents[section]} onSave={save} onDirty={onDirty} />;
}
function Page({ section, children }) {
  const [dirty, setDirty] = useState(false); useUnsaved(dirty);
  return <><h1>{DOCUMENTS[section].title}</h1><div className="slab slab--form"><Document section={section} onDirty={setDirty} /></div>{children}</>;
}

export const AboutPage = () => <Page section="about" />;
export const ContactPage = () => <Page section="contact" />;
export const SettingsPage = () => <Page section="settings"><Versions /><Password /><Data /></Page>;
export function SkillsPage() {
  const [dirty, setDirty] = useState(false); useUnsaved(dirty);
  return (
    <>
      <List kind="skill" note="The first four in each category grow as crystals on the plant. The rest appear in the list." />
      <section className="block"><h2>Categories</h2><p className="quiet">The plant has three branches, one for each category. A category without visible skills is left out.</p><div className="slab slab--form slab--pairs"><Document section="groups" onDirty={setDirty} /></div></section>
    </>
  );
}
