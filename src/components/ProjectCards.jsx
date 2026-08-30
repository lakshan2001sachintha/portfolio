import React from 'react';
import { motion } from 'framer-motion';

const ProjectCards = ({
  image,
  title,
  description,
  techstack,
  link,
  index,
  role,
  planetColor = '#F5C451',
  planetCode = 'PL-01',
  onInspect,
}) => {
  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, delay: index * 0.1 },
    },
  };

  const techItems = Array.isArray(techstack)
    ? techstack
    : String(techstack)
        .split('•')
        .map((item) => item.trim())
        .filter(Boolean);

  return (
    <motion.div
      variants={itemVariants}
      className="group planet-orbit-card w-full cursor-pointer flex flex-col justify-between"
      onClick={() => onInspect && onInspect({ image, title, description, techstack: techItems, link, role, planetColor, planetCode })}
    >
      {/* Soft planet radial halo */}
      <div
        className="planet-halo"
        style={{
          background: `radial-gradient(circle, ${planetColor} 0%, transparent 70%)`,
          top: '-3rem',
          right: '-3rem',
        }}
      />

      <div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl bg-slate-950">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E17] via-[#0A0E17]/40 to-transparent"></div>

        {/* Orbit planet badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur border border-slate-700/80 text-xs font-mono">
          <span className="h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: planetColor }}></span>
          <span className="text-white font-bold">{planetCode}</span>
        </div>

        {/* Zoom In button hint */}
        <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-[var(--star-gold)] text-slate-950 text-xs font-mono font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_15px_rgba(245,196,81,0.5)]">
          ZOOM IN 🔍
        </div>
      </div>

      <div className="p-6 flex flex-col justify-between flex-1 relative z-10">
        <div>
          <span className="text-[0.7rem] font-mono text-[var(--star-cyan)] uppercase tracking-widest block mb-1">
            MISSION // {role || 'EXPLORED PLANET'}
          </span>
          <h3 className="text-xl font-bold font-heading text-white group-hover:text-[var(--star-gold)] transition-colors">
            {title}
          </h3>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <div className="flex flex-wrap gap-1.5 mb-4">
            {techItems.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 text-[0.75rem] font-mono text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              className="text-xs font-mono font-bold text-[var(--star-gold)] hover:underline flex items-center gap-1"
              onClick={(e) => {
                e.stopPropagation();
                if (onInspect) onInspect({ image, title, description, techstack: techItems, link, role, planetColor, planetCode });
              }}
            >
              MISSION SPECS →
            </button>
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-mono text-[var(--star-cyan)] hover:text-white transition-colors"
            >
              GITHUB ↗
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectCards;
