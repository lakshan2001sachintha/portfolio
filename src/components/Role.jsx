import { motion } from 'framer-motion';
import { FiArrowDown, FiDownload } from 'react-icons/fi';
import Decode from './Decode';
import Jungle from './Jungle';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

function Role() {
  return (
    <section id="hero" className="hero" data-zone="sky">
      <div className="world world--giant" data-world="giant" data-light="0.7" data-depth="8" />
      <div className="world world--moon" data-world="home" data-light="0.75" data-depth="14" />
      <div className="mountain mountain--far" data-world="mountain" data-light="0.8" data-seed="5.2" data-fade="0.62" data-depth="20" />
      <div className="mountain mountain--mid" data-world="mountain" data-light="0.8" data-seed="2.4" data-fade="0.8" data-depth="30" />
      <div className="mountain mountain--near" data-world="mountain" data-light="0.8" data-seed="8.6" data-fade="1" data-depth="46" />
      <Jungle />
      <div className="sprite sprite--1" data-world="sprite" data-seed="1" data-depth="60" />
      <div className="sprite sprite--2" data-world="sprite" data-seed="2" data-depth="40" data-fade="0.8" />
      <div className="sprite sprite--3" data-world="sprite" data-seed="3" data-depth="30" data-fade="0.7" />

      <div className="shell hero__content">
        <h1 className="hero__name">
          <Decode text="Sachintha Lakshan" delay={350} step={60} />
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="hero__lead">
            I’m a full-stack developer. I grow web apps from the roots up:
            database, API and interface.
          </p>
          <div className="actions">
            <a className="button button--gold" href="#projects">
              See projects <FiArrowDown aria-hidden="true" />
            </a>
            <a className="button button--line" href={pdf} download>
              Download CV <FiDownload aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Role;
