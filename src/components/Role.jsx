import React from 'react';
import { motion } from 'framer-motion';
import GlitchAvatar from './GlitchAvatar';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

function Role() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.18,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <section id="hero" className="section-block pt-8 sm:pt-12 md:pt-16">
      <div className="hero-grid">
        <motion.div
          className="hero-copy"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="content-grid gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="section-kicker">
                <span className="h-2 w-2 rounded-full bg-[var(--star-gold)] animate-ping"></span>
                MISSION CONTROL // LAUNCH PHASE
              </span>
              <span className="text-[0.72rem] font-mono text-[var(--star-cyan)] px-2.5 py-1 rounded-full bg-[rgba(6,182,212,0.1)] border border-[rgba(6,182,212,0.25)]">
                RA 19h 50m / DEC +08°
              </span>
            </div>

            <h1 className="hero-title">
              <span className="text-slate-400 font-normal block text-2xl sm:text-3xl md:text-4xl mb-2 font-mono">
                SACHINTHA LAKSHAN
              </span>
              Building digital experiences across the <span className="bg-gradient-to-r from-[var(--star-gold)] via-[var(--star-cyan)] to-purple-400 bg-clip-text text-transparent">cosmos</span>.
            </h1>

            <p className="hero-summary">
              Intern Software Engineer specializing in Web Applications and full-stack engineering. Crafting calm, structured, and high-performance digital products from conceptual launch to full orbit.
            </p>
          </motion.div>

          {/* Mission Telemetry Indicators */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="hud-card border-slate-800/80">
              <p className="hud-tag">CURRENT ROLE</p>
              <p className="mt-1 text-sm font-semibold text-white font-heading">Software Engineer Intern @ Zygno</p>
            </div>
            <div className="hud-card border-slate-800/80">
              <p className="hud-tag">PRIMARY STACK</p>
              <p className="mt-1 text-sm font-semibold text-white font-heading">TanStack • TS • Supabase</p>
            </div>
            <div className="hud-card border-slate-800/80 col-span-2 sm:col-span-1">
              <p className="hud-tag">STATUS</p>
              <p className="mt-1 text-sm font-semibold text-emerald-400 font-heading flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                Available for Roles
              </p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="hero-actions pt-4">
            <a className="button-primary" href="#projects">
              Explore Missions
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </a>
            <a className="button-secondary" href={pdf} download>
              Download CV
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3m0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </a>
          </motion.div>
        </motion.div>

        {/* Space Viewport & Astronaut Avatar Frame */}
        <motion.div
          className="hero-composition"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          {/* Main Celestial Frame */}
          <div className="celestial-frame">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80"></span>
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80"></span>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80"></span>
              </div>
              <span className="text-[0.68rem] font-mono text-[var(--star-cyan)] tracking-widest uppercase">
                PILOT_VIEWPORT // HOVER TO SCAN
              </span>
            </div>

            {/* Resized Profile Picture Component (~65% of original) with Glitch Reveal */}
            <div className="py-2 relative flex flex-col items-center justify-center">
              <GlitchAvatar />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <span className="text-slate-500 block">EDUCATION</span>
                <span className="text-slate-200 font-semibold font-sans">BSc (Hons) Computing</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <span className="text-slate-500 block">FOCUS AREA</span>
                <span className="text-slate-200 font-semibold font-sans">Web & Full-Stack</span>
              </div>
            </div>
          </div>

          {/* Floating Stardust Pills */}
          <motion.div
            className="absolute -bottom-4 -left-4 hidden md:flex items-center gap-2 p-3 rounded-2xl bg-slate-900/90 border border-slate-700/60 shadow-2xl backdrop-blur-xl"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="text-xl">🚀</span>
            <div>
              <p className="text-[0.68rem] font-mono text-slate-400 uppercase">EXPERIENCE</p>
              <p className="text-xs font-semibold text-white">Full-Stack Web Apps</p>
            </div>
          </motion.div>

          <motion.div
            className="absolute -top-4 -right-4 hidden md:flex items-center gap-2 p-3 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl backdrop-blur-xl"
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <span className="text-xl">⭐</span>
            <div>
              <p className="text-[0.68rem] font-mono text-[var(--star-gold)] uppercase">HIGHLIGHT</p>
              <p className="text-xs font-semibold text-white">4+ Key Missions Built</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default Role;
