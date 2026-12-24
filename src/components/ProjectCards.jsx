import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import Decode from './Decode';
import Reveal from './Reveal';

function ProjectCards({ world, planet, color, title, description, stack, image, code, demo, flip }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const tilt = useTransform(scrollYProgress, [0, 0.45, 1], [flip ? -16 : 16, 0, flip ? 8 : -8]);
  const rise = useTransform(scrollYProgress, [0, 1], [70, -70]);

  return (
    <article ref={ref} className={`project shell ${flip ? 'project--flip' : ''}`} style={{ '--accent': color }}>
      <div className="project__sky">
        <div className="world world--project" data-world={world} data-light={flip ? '0.6' : '-0.6'} />
        <motion.a
          className="project__shot"
          style={{ rotateY: tilt, y: rise }}
          href={demo ?? code}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img src={image} alt="" loading="lazy" />
        </motion.a>
      </div>
      <div className="project__text">
        <h3><Decode text={title} step={45} /></h3>
        <Reveal>
          <p className="project__planet">{planet}</p>
          <p>{description}</p>
          <ul className="stack" aria-label="Built with">
            {stack.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
          <div className="actions">
            {demo && (
              <a className="button button--accent" href={demo} target="_blank" rel="noopener noreferrer">
                Open {title} <FiArrowUpRight aria-hidden="true" />
              </a>
            )}
            <a className="button button--line" href={code} target="_blank" rel="noopener noreferrer">
              <FiGithub aria-hidden="true" /> Source code
            </a>
          </div>
        </Reveal>
      </div>
    </article>
  );
}

export default ProjectCards;
