import { motion } from 'framer-motion';
import { FiArrowDown, FiDownload } from 'react-icons/fi';
import Alien from './Alien';
import Decode from './Decode';
import Terrain from './Terrain';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

function Role() {
  return (
    <section id="hero" className="hero">
      <div className="world world--home" data-world="home" data-light="0.75" />
      <div className="jelly jelly--hero" data-world="jelly" data-light="0.2" data-fade="0.9" />
      <div className="jelly jelly--hero-small" data-world="jelly" data-light="0.7" data-fade="0.6" />
      <Terrain />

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
            I’m a full-stack developer. I build web apps for this world and
            imagine what the others look like.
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
      <Alien />
    </section>
  );
}

export default Role;
