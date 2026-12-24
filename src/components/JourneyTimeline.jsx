import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Decode from './Decode';
import Reveal from './Reveal';

const stops = [
  {
    when: 'Aug 2026 to now',
    role: 'Software Engineer Intern',
    place: 'Zygno',
    text: 'Building modern web applications and features with TanStack, TypeScript, Supabase and React.',
    color: '#F5C451',
  },
  {
    when: 'Dec 2025 to Jun 2026',
    role: 'Software Engineer Intern',
    place: 'Gamage Recruiters (PVT) Ltd',
    text: 'Developed and maintained backend APIs, supported database integration, and fixed defects in an Agile team.',
    color: '#C084FC',
  },
  {
    when: '2023 to now',
    role: 'BSc (Hons) in Computing and Information Systems',
    place: 'Sabaragamuwa University of Sri Lanka',
    text: 'Software architecture, data structures, web engineering and database systems.',
    color: '#38BDF8',
  },
];

function JourneyTimeline() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const clipPath = useTransform(progress, (v) => `inset(0 -20px ${100 - v * 100}% -20px)`);
  const top = useTransform(progress, (v) => `${v * 100}%`);

  return (
    <section id="journey" className="section shell">
      <div className="jelly jelly--journey" data-world="jelly" data-light="0.45" data-fade="0.8" />
      <h2 className="title"><Decode text="The route so far" /></h2>
      <ol ref={ref} className="route">
        <li className="route__track" aria-hidden="true">
          <motion.span className="route__trail" style={{ clipPath }} />
          <motion.span className="route__comet" style={{ top }} />
        </li>
        {stops.map((stop) => (
          <li key={stop.when} className="route__stop" style={{ '--accent': stop.color }}>
            <Reveal>
              <p className="route__when">{stop.when}</p>
              <h3>{stop.role}</h3>
              <p className="route__place">{stop.place}</p>
              <p>{stop.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default JourneyTimeline;
