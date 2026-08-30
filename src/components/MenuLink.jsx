import React from 'react';
import { motion } from 'framer-motion';

const MenuLink = ({ href, label, active = false, onNavigate, mobile = false }) => {
  const handleClick = (event) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <motion.a
      href={href}
      onClick={handleClick}
      aria-current={active ? 'page' : undefined}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={`nav-link ${mobile ? 'nav-link--mobile text-lg py-3' : ''}`}
    >
      <span>{label}</span>
      {active ? (
        <span className="ml-2 text-[0.65rem] font-mono font-bold tracking-[0.2em] text-[var(--star-gold)] px-1.5 py-0.5 rounded bg-[rgba(245,196,81,0.15)] border border-[rgba(245,196,81,0.3)]">
          LOC
        </span>
      ) : null}
    </motion.a>
  );
};

export default MenuLink;
