import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MenuLink from './MenuLink';

function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const links = [
    { label: 'Launch', href: '#hero' },
    { label: 'Origin', href: '#about' },
    { label: 'Constellation', href: '#skills' },
    { label: 'Missions', href: '#projects' },
    { label: 'Journey', href: '#journey' },
    { label: 'Credentials', href: '#certifications' },
    { label: 'Transmission', href: '#contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target?.id) {
          setActiveSection(visibleEntry.target.id);
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: [0.15, 0.3, 0.5, 0.75],
      }
    );

    links.forEach((link) => {
      const section = document.querySelector(link.href);
      if (section) {
        observer.observe(section);
      }
    });

    const heroSection = document.getElementById('hero');
    if (heroSection) {
      observer.observe(heroSection);
    }

    return () => observer.disconnect();
  }, []);

  const navigateTo = (href) => {
    const id = href.replace('#', '');
    const section = document.getElementById(id);

    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }

    setMenuOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="nav-shell"
    >
      <div className={`site-shell ${scrolled ? 'nav-panel nav-panel--scrolled' : 'nav-panel'}`}>
        <div className="hidden items-center justify-between gap-6 px-6 py-3.5 lg:flex">
          <button
            type="button"
            onClick={() => navigateTo('#hero')}
            className="nav-wordmark text-left group"
            aria-label="Sachintha Lakshan Mission Control"
          >
            <span className="nav-monogram group-hover:scale-105 transition-transform">SL</span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold font-heading tracking-tight text-white group-hover:text-[var(--star-gold)] transition-colors">
                Sachintha Lakshan
              </span>
              <span className="flex items-center gap-1.5 text-[0.7rem] font-mono text-[var(--star-cyan)] uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                SYSTEM OPERATIONAL
              </span>
            </span>
          </button>

          <div className="flex items-center gap-7">
            <div className="flex items-center gap-6">
              {links.map((link) => (
                <MenuLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={activeSection === link.href.replace('#', '')}
                  onNavigate={navigateTo}
                />
              ))}
            </div>

            <a
              className="button-primary px-5 py-2.5 text-sm font-semibold"
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                navigateTo('#contact');
              }}
            >
              Transmit Signal
            </a>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex items-center justify-between gap-4 px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => navigateTo('#hero')}
            className="nav-wordmark text-left"
            aria-label="Sachintha Lakshan Mission Control"
          >
            <span className="nav-monogram">SL</span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold font-heading text-white">Sachintha Lakshan</span>
              <span className="flex items-center gap-1 text-[0.65rem] font-mono text-[var(--star-cyan)] uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ONLINE
              </span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            <a
              className="button-primary text-xs px-3.5 py-2 sm:inline-flex"
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                navigateTo('#contact');
              }}
            >
              Contact
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/80 border border-slate-700/60 text-slate-200"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen ? (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-5 py-4 lg:hidden border-t border-slate-800/80 bg-slate-950/95 rounded-b-2xl"
          >
            <div className="grid gap-1">
              {links.map((link) => (
                <MenuLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={activeSection === link.href.replace('#', '')}
                  onNavigate={navigateTo}
                  mobile
                />
              ))}
              <a
                className="button-primary mt-4 w-full justify-center"
                href="#contact"
                onClick={(event) => {
                  event.preventDefault();
                  navigateTo('#contact');
                }}
              >
                Transmit Signal
              </a>
            </div>
          </motion.div>
        ) : null}
      </div>
    </motion.nav>
  );
}

export default NavBar;
