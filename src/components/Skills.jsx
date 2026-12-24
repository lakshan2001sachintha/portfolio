import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  SiAdobephotoshop, SiDocker, SiFigma, SiGit, SiMongodb, SiNextdotjs, SiOpenjdk,
  SiPostgresql, SiReact, SiSupabase, SiTailwindcss, SiTypescript,
} from 'react-icons/si';
import Decode from './Decode';
import Reveal from './Reveal';

const orbits = [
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
  const [active, setActive] = useState(orbits[0].items[1]);

  return (
    <section id="skills" className="section shell skills">
      <div>
        <h2 className="title"><Decode text="Twelve moons, one toolkit" /></h2>
        <Reveal>
          <p className="lead">Pick a moon, or a name, to see what I use it for.</p>
          {orbits.map((orbit) => (
            <div key={orbit.name} className="skillset" style={{ '--accent': orbit.color }}>
              <h3>{orbit.name}</h3>
              <ul>
                {orbit.items.map((skill) => (
                  <li key={skill.name}>
                    <button
                      type="button"
                      aria-pressed={active === skill}
                      onClick={() => setActive(skill)}
                      onMouseEnter={() => setActive(skill)}
                      onFocus={() => setActive(skill)}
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

      <Reveal className="orrery" y={0}>
        <div className="orrery__star" aria-hidden="true">
          <AnimatePresence mode="wait">
            <motion.span
              key={active.name}
              initial={{ scale: 0, rotate: -60 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 60 }}
              transition={{ duration: 0.2 }}
            >
              <active.icon />
            </motion.span>
          </AnimatePresence>
        </div>
        {orbits.map((orbit, ring) => (
          <div
            key={orbit.name}
            className="orbit"
            aria-hidden="true"
            style={{ '--size': `${46 + ring * 26}%`, '--speed': `${48 + ring * 26}s`, '--accent': orbit.color }}
          >
            {orbit.items.map((skill, i) => (
              <div key={skill.name} className="orbit__arm" style={{ '--angle': `${i * 90 + ring * 31}deg` }}>
                <span
                  className={`moon ${active === skill ? 'is-active' : ''}`}
                  onMouseEnter={() => setActive(skill)}
                  onClick={() => setActive(skill)}
                >
                  <skill.icon />
                </span>
              </div>
            ))}
          </div>
        ))}
      </Reveal>
    </section>
  );
}

export default Skills;
