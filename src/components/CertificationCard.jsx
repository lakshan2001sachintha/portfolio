import React from 'react';
import { motion } from 'framer-motion';

const CertificationCard = ({ image, title, link, index, issuer }) => {
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay: index * 0.08 },
    },
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4 }}
      className="group relative p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-[var(--star-gold)]/60 transition-all duration-300 backdrop-blur-xl shadow-lg hover:shadow-[0_0_25px_rgba(245,196,81,0.15)] flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-950 border border-slate-800 mb-4">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E17] via-transparent to-transparent"></div>
          
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur border border-slate-700 text-[0.68rem] font-mono text-[var(--star-gold)] font-bold">
            CREDENTIAL #{String(index + 1).padStart(2, '0')}
          </div>
        </div>

        <span className="text-[0.7rem] font-mono text-[var(--star-cyan)] uppercase tracking-wider block mb-1">
          ISSUER // {issuer || 'VERIFIED AUTHORITY'}
        </span>
        <h3 className="text-lg font-bold font-heading text-white group-hover:text-[var(--star-gold)] transition-colors">
          {title}
        </h3>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
        <span className="text-[0.68rem] font-mono text-emerald-400 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          VERIFIED BADGE
        </span>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono font-bold text-[var(--star-gold)] hover:underline flex items-center gap-1"
        >
          VERIFY ↗
        </a>
      </div>
    </motion.div>
  );
};

export default CertificationCard;
