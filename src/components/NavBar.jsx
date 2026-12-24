import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../content';
import SoundToggle from './SoundToggle';
import { FiMenu, FiX } from 'react-icons/fi';

const links = [
  ['about', 'About'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['journey', 'Journey'],
  ['certifications', 'Certificates'],
  ['contact', 'Contact'],
];

function NavBar() {
  const [active, setActive] = useState('hero');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    ['hero', ...links.map(([id]) => id)].forEach((id) => observer.observe(document.getElementById(id)));
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  const items = links.map(([id, label]) => (
    <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>
      {label}
      {active === id && !open && <motion.i layoutId="nav-light" transition={{ type: 'spring', stiffness: 260, damping: 26 }} />}
    </a>
  ));

  return (
    <header className={`nav ${scrolled || open ? 'nav--solid' : ''}`}>
      <div className="shell nav__bar">
        <a href="#hero" className="nav__name" onClick={() => setOpen(false)}>{profile.name.split(/\s+/)[0]}</a>
        <nav className="nav__links" aria-label="Main">{items}</nav>
        <SoundToggle />
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="nav__sheet shell"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {items}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export default NavBar;
