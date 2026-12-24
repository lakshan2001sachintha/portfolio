import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FiArrowDown, FiDownload } from 'react-icons/fi';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

const split = (word) => [...word].map((letter, i) => <span key={i} className="hero__letter">{letter}</span>);

function Role() {
  const ref = useRef(null);
  useEffect(() => {
    const media = gsap.matchMedia(ref);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero__letter', { opacity: 0, y: 40, filter: 'blur(14px)', duration: 1.5, stagger: { each: 0.045, from: 'random' }, clearProps: 'filter' }, 0.15)
        .from('.hero__more > *', { autoAlpha: 0, y: 22, duration: 1.1, stagger: 0.14 }, 0.75);
    });
    return () => media.revert();
  }, []);

  return (
    <section id="hero" className="hero shell" data-stop="hero" ref={ref}>
      <h1 className="hero__name" aria-label="Sachintha Lakshan"><span aria-hidden="true">{split('Sachintha')}</span> <span aria-hidden="true">{split('Lakshan')}</span></h1>
      <div className="hero__more">
        <p className="lead">I’m a full-stack developer. I grow web apps from the roots up: database, API and interface.</p>
        <div className="actions">
          <a className="button button--main" href="#projects">See projects <FiArrowDown aria-hidden="true" /></a>
          <a className="button" href={pdf} download>Download CV <FiDownload aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

export default Role;
