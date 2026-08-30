import React from 'react';
import { motion } from 'framer-motion';

const JourneyTimeline = () => {
  const milestones = [
    {
      year: '2026 AUGUST — PRESENT',
      role: 'Intern Software Engineer',
      organization: 'Zygno',
      type: 'CAREER MILESTONE',
      description: 'Actively engineering modern web applications and features at Zygno utilizing TanStack, TypeScript, Supabase, and React.',
      starColor: '#F5C451',
      tags: ['TanStack', 'TypeScript', 'Supabase', 'React'],
    },
    {
      year: '2023 — PRESENT',
      role: 'BSc (Hons) in Computing & Information Systems',
      organization: 'Higher Academic Orbit',
      type: 'ACADEMIC MISSION',
      description: 'Comprehensive study of computer science principles, database systems, web development, software design patterns, and algorithm complexity.',
      starColor: '#38BDF8',
      tags: ['Software Architecture', 'Data Structures', 'Web Engineering', 'DBMS'],
    },
  ];

  return (
    <section id="journey" className="section-block">
      <div className="surface-card p-6 sm:p-10 lg:p-12 border-slate-800/80">
        <div className="surface-card__glow"></div>

        <div className="max-w-3xl content-grid gap-4 mb-12">
          <div className="flex flex-wrap items-center gap-3">
            <span className="section-kicker">JOURNEY THROUGH THE COSMOS</span>
            <span className="text-xs font-mono text-[var(--star-cyan)]">TRAJECTORY PATH</span>
          </div>
          <h2 className="section-title">
            Key milestones along my engineering trajectory.
          </h2>
          <p className="section-lead">
            A chronological timeline through space, marking academic training, software engineering experience at Zygno, and key achievements.
          </p>
        </div>

        {/* Trajectory Timeline Container */}
        <div className="relative pl-6 sm:pl-10 md:pl-0">
          {/* Vertical Glowing Trajectory Line */}
          <div className="trajectory-line"></div>

          <div className="grid gap-10">
            {milestones.map((item, index) => {
              const isEven = index % 2 === 0;

              return (
                <motion.div
                  key={item.role}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  className={`relative grid gap-6 md:grid-cols-2 md:items-center ${
                    isEven ? 'md:text-right' : ''
                  }`}
                >
                  {/* Trajectory Node Star Pin */}
                  <div className="absolute left-[-1.5rem] md:left-1/2 md:translate-x-[-50%] top-2 z-20">
                    <div
                      className="trajectory-node"
                      style={{ borderColor: item.starColor }}
                    >
                      <span
                        className="h-3 w-3 rounded-full animate-ping"
                        style={{ backgroundColor: item.starColor }}
                      ></span>
                    </div>
                  </div>

                  {/* Left Side Content */}
                  <div className={`md:px-8 ${isEven ? '' : 'md:order-2'}`}>
                    <div className="hud-card border-slate-800 bg-slate-950/75 p-6 hover:border-[var(--star-gold)]/40 transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className="text-xs font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded bg-slate-900 border border-slate-800"
                          style={{ color: item.starColor }}
                        >
                          {item.type}
                        </span>
                        <span className="text-xs font-mono text-slate-400 font-bold">{item.year}</span>
                      </div>

                      <h3 className="text-xl font-bold font-heading text-white">{item.role}</h3>
                      <p className="text-xs font-mono text-[var(--star-cyan)] mt-0.5">{item.organization}</p>
                      
                      <p className="mt-3 text-sm text-slate-300 leading-relaxed">{item.description}</p>

                      <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/80">
                        {item.tags.map((tag) => (
                          <span key={tag} className="px-2.5 py-1 rounded bg-slate-900/90 text-[0.7rem] font-mono text-slate-400">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Empty Right Column for Alternating Balance on Desktop */}
                  <div className={`hidden md:block ${isEven ? 'order-2' : 'order-1'}`}></div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default JourneyTimeline;
