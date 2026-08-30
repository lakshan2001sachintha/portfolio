import React, { useState } from 'react';
import { motion } from 'framer-motion';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [transmitting, setTransmitting] = useState(false);
  const [transmitted, setTransmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setTransmitting(true);
    setTimeout(() => {
      setTransmitting(false);
      setTransmitted(true);
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setTransmitted(false), 5000);
    }, 1200);
  };

  const socialLinks = [
    {
      name: 'GitHub',
      icon: 'devicon-github-original',
      url: 'https://github.com/lakshan2001sachintha',
      handle: '@lakshan2001sachintha',
    },
    {
      name: 'LinkedIn',
      icon: 'devicon-linkedin-plain',
      url: 'https://www.linkedin.com/in/sachintha-lakshan-ba293a2b4/',
      handle: 'Sachintha Lakshan',
    },
  ];

  const links = [
    { label: 'Launch', href: '#hero' },
    { label: 'Origin', href: '#about' },
    { label: 'Constellation', href: '#skills' },
    { label: 'Missions', href: '#projects' },
    { label: 'Journey', href: '#journey' },
    { label: 'Credentials', href: '#certifications' },
    { label: 'Transmission', href: '#contact' },
  ];

  return (
    <footer className="footer-shell section-block pt-0">
      {/* Contact Section: "Send a Transmission" */}
      <section id="contact" className="mb-16">
        <div className="surface-card p-6 sm:p-10 lg:p-12 border-slate-800/80 surface-card--hud">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            {/* Transmission Info & Radar HUD */}
            <div className="content-grid gap-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="section-kicker">SEND A TRANSMISSION</span>
                <span className="text-xs font-mono text-[var(--star-cyan)] flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  SIGNAL FREQUENCY ACTIVE
                </span>
              </div>

              <h2 className="section-title">
                Initiate a signal transmission for collaboration or inquiries.
              </h2>

              <p className="section-lead">
                Whether you have a web application idea, a full-stack web project, or a software engineering role available, send a transmission directly below.
              </p>

              {/* Live Radar Satellite Sweep Animation HUD */}
              <div className="flex items-center gap-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <div className="radar-display">
                  <div className="radar-grid-ring"></div>
                  <div className="radar-sweep-line animate-radar-sweep"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[var(--star-gold)] shadow-[0_0_10px_#F5C451]"></div>
                  <div className="absolute top-[30%] left-[65%] h-1.5 w-1.5 rounded-full bg-[var(--star-cyan)] animate-ping"></div>
                </div>

                <div className="grid gap-1 font-mono text-xs">
                  <div className="text-slate-400">TELEMETRY_STATUS: <span className="text-emerald-400">OPTIMAL</span></div>
                  <div className="text-slate-400">SIGNAL_STRENGTH: <span className="text-[var(--star-gold)]">99.8%</span></div>
                  <div className="text-slate-400">RESPONSE_TIME: <span className="text-[var(--star-cyan)]">&lt; 24 HOURS</span></div>
                  <div className="text-slate-500 text-[0.68rem] mt-1">LOCATION: COLOMBO / DEEP SPACE</div>
                </div>
              </div>

              {/* Direct Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                <a className="button-primary" href={pdf} download>
                  Download CV PDF
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3m0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Transmission Form */}
            <div className="hud-card border-slate-800 bg-slate-950/80 p-6 sm:p-8">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-5">
                <span className="text-xs font-mono text-[var(--star-gold)] tracking-widest uppercase">
                  TRANSMISSION_TERMINAL // ENCRYPTED
                </span>
                <span className="h-2 w-2 rounded-full bg-[var(--star-gold)] animate-ping"></span>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                    TRANSMITTER NAME / CALLSIGN *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Commander / Alex Smith"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-[var(--star-gold)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                    SIGNAL RETURN EMAIL *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="alex@cosmos.dev"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-[var(--star-gold)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-1.5">
                    TRANSMISSION PAYLOAD (MESSAGE) *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your project, role, or mission parameters..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:border-[var(--star-gold)] focus:outline-none transition-colors resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={transmitting}
                  className="button-primary w-full justify-center text-sm font-mono uppercase tracking-wider py-3.5"
                >
                  {transmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-slate-950 animate-ping"></span>
                      TRANSMITTING SIGNAL...
                    </span>
                  ) : (
                    'BROADCAST TRANSMISSION 🚀'
                  )}
                </button>

                {transmitted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 text-xs font-mono text-center"
                  >
                    ✓ TRANSMISSION RECEIVED BY SACHINTHA LAKSHAN! ACKNOWLEDGEMENT EN ROUTE.
                  </motion.div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Space Outpost Footer */}
      <div className="site-shell">
        <div className="surface-card p-6 sm:p-8 border-slate-800">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="nav-monogram">SL</span>
                <div>
                  <h3 className="text-base font-bold font-heading text-white">Sachintha Lakshan</h3>
                  <p className="text-xs font-mono text-[var(--star-cyan)]">Web & Full-Stack Developer</p>
                </div>
              </div>
            </div>

            {/* Quick Navigation Links */}
            <div className="flex flex-wrap gap-4">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs font-mono text-slate-400 hover:text-[var(--star-gold)] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Social Transmissions */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white hover:border-[var(--star-gold)] transition-colors text-xs font-mono"
                >
                  <i className={`${social.icon} text-base`}></i>
                  <span>{social.name}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="editorial-rule my-6"></div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 font-mono">
            <p>© {currentYear} Sachintha Lakshan. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
