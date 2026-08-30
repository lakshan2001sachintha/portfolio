import React from 'react';
import { motion } from 'framer-motion';
import two from '../assets/two.png';

const About = () => {
  const flightLogs = [
    {
      id: 'LOG-001',
      title: 'Computing & Info Systems Academic Foundation',
      desc: 'Ground control training in software architecture, algorithm design, data engineering, and system design fundamentals.',
    },
    {
      id: 'LOG-002',
      title: 'Full-Stack Orbital Mechanics',
      desc: 'Hands-on experience engineering scalable web applications using React, Next.js, Spring Boot, Java, MongoDB, and PostgreSQL.',
    },
  ];

  return (
    <section id="about" className="section-block">
      <div className="surface-card p-6 sm:p-10 lg:p-12 border-slate-800/80">
        <div className="surface-card__glow"></div>

        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <motion.div
            className="content-grid gap-5"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="section-kicker">ORIGIN STORY</span>
              <span className="text-xs font-mono text-[var(--star-gold)]">MISSION BRIEFING</span>
            </div>

            <h2 className="section-title">
              A developer driven by composition, clarity, and dependable code execution.
            </h2>

            <p className="section-lead">
              Every software project is like a mission into the unknown: it requires precise navigation, robust structural integrity, and clear interface communication.
            </p>

            <p className="text-slate-300 leading-relaxed">
              With a background in Computing and Information Systems, I bring a methodical approach to web application engineering. I enjoy crafting solutions where design aesthetic and engineering reliability move in perfect sync.
            </p>

            <div className="editorial-rule my-2"></div>

            <div className="grid gap-3">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[var(--star-gold)]"></span>
                <span>Intern Software Engineer with real project experience</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[var(--star-cyan)]"></span>
                <span>Specialized in modern front-end & full-stack web builds</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="h-2 w-2 rounded-full bg-purple-400"></span>
                <span>Strong backend fundamentals in Spring Boot, Java & Databases</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a className="button-primary" href="#projects">
                View Explored Planets
              </a>
              <a className="button-ghost" href="#contact">
                Transmit Signal
              </a>
            </div>
          </motion.div>

          {/* Mission Briefing Cards */}
          <motion.div
            className="grid gap-4"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <span className="text-xs font-mono text-[var(--star-cyan)] tracking-wider">
                  FLIGHT_LOGS // RECENT DIRECTIVES
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              </div>

              <div className="grid gap-4">
                {flightLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-[var(--star-gold)]/40 transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[0.68rem] font-mono text-[var(--star-gold)] group-hover:text-[var(--star-cyan)] transition-colors">
                        {log.id}
                      </span>
                      <span className="text-[0.65rem] font-mono text-slate-500">DECRYPTED</span>
                    </div>
                    <h3 className="text-base font-bold text-white font-heading">{log.title}</h3>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{log.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;
