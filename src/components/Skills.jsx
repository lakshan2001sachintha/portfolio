import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  SiAdobephotoshop, SiDocker, SiFigma, SiGit, SiMongodb, SiNextdotjs, SiOpenjdk,
  SiPostgresql, SiReact, SiSupabase, SiTailwindcss, SiTypescript,
} from 'react-icons/si';
import Decode from './Decode';
import Reveal from './Reveal';
import SkillTree from './SkillTree';
import { effects } from '../sound/soundscape';

const groups = [
  {
    name: 'Interfaces',
    color: '#38BDF8',
    items: [
      { icon: SiTypescript, name: 'TypeScript', desc: 'Strict typing, interface contracts and generics.' },
      { icon: SiReact, name: 'React & TanStack', desc: 'TanStack Query and Router, component design, custom hooks.' },
      { icon: SiNextdotjs, name: 'Next.js', desc: 'App Router, server rendering, static generation, API routes.' },
      { icon: SiTailwindcss, name: 'Tailwind CSS', desc: 'Custom design tokens and responsive layout.' },
    ],
  },
  {
    name: 'Backend and data',
    color: '#C084FC',
    items: [
      { icon: SiSupabase, name: 'Supabase', desc: 'Postgres, row level security, auth and storage.' },
      { icon: SiOpenjdk, name: 'Java & Spring', desc: 'Spring Boot REST APIs and dependency injection.' },
      { icon: SiMongodb, name: 'MongoDB', desc: 'Document schemas and aggregation pipelines.' },
      { icon: SiPostgresql, name: 'PostgreSQL', desc: 'Relational modelling, SQL queries and indexing.' },
    ],
  },
  {
    name: 'Tools and design',
    color: '#F5C451',
    items: [
      { icon: SiFigma, name: 'Figma', desc: 'Wireframes, prototypes and component libraries.' },
      { icon: SiAdobephotoshop, name: 'Photoshop', desc: 'Asset editing and visual composition.' },
      { icon: SiDocker, name: 'Docker', desc: 'Dockerfiles, containers and multi-stage builds.' },
      { icon: SiGit, name: 'Git & GitHub', desc: 'Feature branches, pull requests and reviews.' },
    ],
  },
];

function Skills() {
  const [active, setActive] = useState(groups[0].items[1]);
  const pick = useCallback((skill) => {
    if (skill === active) return;
    setActive(skill);
    effects.touch(groups.flatMap((group) => group.items).indexOf(skill));
  }, [active]);

  return (
    <section id="skills" data-zone="forest" className="section shell skills">
      <div>
        <h2 className="title"><Decode text="Every skill shares a root" /></h2>
        <Reveal>
          <p className="lead">Touch a pod, or a name, to see what I use it for.</p>
          {groups.map((group) => (
            <div key={group.name} className="skillset" style={{ '--accent': group.color }}>
              <h3>{group.name}</h3>
              <ul>
                {group.items.map((skill) => (
                  <li key={skill.name}>
                    <button
                      type="button"
                      aria-pressed={active === skill}
                      onClick={() => pick(skill)}
                      onMouseEnter={() => pick(skill)}
                      onFocus={() => pick(skill)}
                    >
                      {skill.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="skills__detail" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.p
                key={active.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <strong>{active.name}.</strong> {active.desc}
              </motion.p>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>

      <Reveal y={0}>
        <SkillTree groups={groups} active={active} onPick={pick} />
      </Reveal>
    </section>
  );
}

export default Skills;
