import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  SiAdobephotoshop,
  SiDocker,
  SiFigma,
  SiGit,
  SiJavascript,
  SiMongodb,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiOpenjdk,
  SiSpring,
  SiTailwindcss,
  SiTypescript,
  SiSupabase,
} from 'react-icons/si';

const Skills = () => {
  const [activeCategory, setActiveCategory] = useState('Frontend');
  const [hoveredSkill, setHoveredSkill] = useState(null);

  const skillsData = [
    {
      category: 'Frontend',
      title: 'Frontend Star Cluster',
      description: 'Engineering modern web interfaces, component systems, TanStack state/routing, and TypeScript apps.',
      color: '#38BDF8',
      items: [
        { icon: SiTypescript, name: 'TypeScript', level: 'Advanced', desc: 'Strict static typing, interface contracts, generic types' },
        { icon: SiReact, name: 'React & TanStack', level: 'Advanced', desc: 'TanStack Query / Router, component lifecycle, custom hooks' },
        { icon: SiNextdotjs, name: 'Next.js', level: 'Intermediate', desc: 'App router, SSR, static generation, API routes' },
        { icon: SiTailwindcss, name: 'Tailwind CSS', level: 'Advanced', desc: 'Custom design tokens, flex/grid, responsive utility layout' },
      ],
    },
    {
      category: 'Backend & Cloud',
      title: 'Backend & Cloud Nebula',
      description: 'Core application logic, Supabase BaaS, RESTful microservices, and database architectures.',
      color: '#7C3AED',
      items: [
        { icon: SiSupabase, name: 'Supabase', level: 'Intermediate', desc: 'PostgreSQL database, Row Level Security, Auth, Storage' },
        { icon: SiOpenjdk, name: 'Java & Spring', level: 'Intermediate', desc: 'OOP concepts, Spring Boot REST APIs, dependency injection' },
        { icon: SiMongodb, name: 'MongoDB', level: 'Intermediate', desc: 'NoSQL document schemas, aggregation pipelines' },
        { icon: SiPostgresql, name: 'PostgreSQL', level: 'Intermediate', desc: 'Relational data modeling, SQL queries, indexing' },
      ],
    },
    {
      category: 'Design & Tools',
      title: 'Telemetry & Design Tools',
      description: 'Design software and engineering tools that support reliable software delivery.',
      color: '#06B6D4',
      items: [
        { icon: SiFigma, name: 'Figma', level: 'Advanced', desc: 'Wireframing, UI prototyping, component libraries' },
        { icon: SiAdobephotoshop, name: 'Photoshop', level: 'Intermediate', desc: 'Asset editing, visual composition, media processing' },
        { icon: SiDocker, name: 'Docker', level: 'Intermediate', desc: 'Containerization, Dockerfiles, multi-stage builds' },
        { icon: SiGit, name: 'Git & GitHub', level: 'Advanced', desc: 'Version control, feature branching, pull requests' },
      ],
    },
  ];

  const currentGroup = skillsData.find((g) => g.category === activeCategory) || skillsData[0];

  return (
    <section id="skills" className="section-block">
      <div className="surface-card p-6 sm:p-10 lg:p-12 border-slate-800/80">
        <div className="surface-card__glow"></div>

        <div className="max-w-3xl content-grid gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="section-kicker">CONSTELLATION OF SKILLS</span>
            <span className="text-xs font-mono text-[var(--star-cyan)]">STAR NETWORK MAP</span>
          </div>
          <h2 className="section-title">
            Connected star nodes forming a constellation of capabilities.
          </h2>
          <p className="section-lead">
            Select a skill cluster or hover over star nodes to ignite the starlight connections and inspect technical details.
          </p>
        </div>

        {/* Category Orbit Selector */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-10 border-b border-slate-800 pb-4">
          {skillsData.map((group) => {
            const isActive = group.category === activeCategory;
            return (
              <button
                key={group.category}
                type="button"
                onClick={() => setActiveCategory(group.category)}
                className={`px-4 py-2.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase transition-all duration-300 flex items-center gap-2 ${
                  isActive
                    ? 'bg-[var(--star-gold)] text-slate-950 shadow-[0_0_20px_rgba(245,196,81,0.4)] scale-105'
                    : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isActive ? '#0A0E17' : group.color }}
                ></span>
                {group.title}
              </button>
            );
          })}
        </div>

        {/* Constellation Display Grid */}
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          {/* Active Category Description */}
          <div className="hud-card border-slate-800 bg-slate-950/70 p-6">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--star-cyan)] mb-2 uppercase">
              <span className="h-2 w-2 rounded-full bg-[var(--star-cyan)] animate-ping"></span>
              CLUSTER_ID // {currentGroup.category.toUpperCase()}
            </div>
            <h3 className="text-2xl font-bold font-heading text-white">{currentGroup.title}</h3>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">{currentGroup.description}</p>

            <div className="editorial-rule my-4"></div>

            {/* Hovered Skill Detail Preview */}
            {hoveredSkill ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-slate-900/90 border border-[var(--star-gold)]/40"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold font-heading text-[var(--star-gold)] flex items-center gap-2">
                    {hoveredSkill.name}
                  </h4>
                  <span className="text-[0.68rem] font-mono text-[var(--star-cyan)] px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800">
                    {hoveredSkill.level}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{hoveredSkill.desc}</p>
              </motion.div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-900/40 border border-dashed border-slate-800 text-xs font-mono text-slate-500">
                ⚡ Hover over any star node to inspect technical specifications.
              </div>
            )}
          </div>

          {/* Interactive Star Nodes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentGroup.items.map((skill, index) => {
              const Icon = skill.icon;
              return (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.08 }}
                  onMouseEnter={() => setHoveredSkill(skill)}
                  onMouseLeave={() => setHoveredSkill(null)}
                  className="group relative p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-[var(--star-gold)] hover:bg-slate-900/90 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-[0_0_25px_rgba(245,196,81,0.2)]"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl grid place-items-center bg-slate-800/80 border border-slate-700 text-2xl text-[var(--star-cyan)] group-hover:text-[var(--star-gold)] group-hover:scale-110 transition-all duration-300 shadow-inner">
                      <Icon />
                    </div>

                    <div>
                      <h4 className="text-base font-bold font-heading text-white group-hover:text-[var(--star-gold)] transition-colors">
                        {skill.name}
                      </h4>
                      <span className="text-[0.7rem] font-mono text-slate-400 uppercase tracking-wider block mt-0.5">
                        {skill.level}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
