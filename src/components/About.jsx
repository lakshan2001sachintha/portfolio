import Decode from './Decode';
import Reveal from './Reveal';
import portrait from '../assets/web/portrait.webp';

const facts = [
  ['Now', 'Software Engineer Intern at Zygno'],
  ['Studying', 'BSc (Hons) in Computing and Information Systems, Sabaragamuwa University'],
  ['Mostly using', 'TanStack, TypeScript and Supabase'],
  ['Status', 'Open to roles'],
];

function About() {
  return (
    <section id="about" data-zone="forest" className="section shell about">
      <div className="sprite sprite--about" data-world="sprite" data-seed="4" data-depth="50" />
      <Reveal className="about__portrait">
        <div className="pod">
          <img src={portrait} alt="Sachintha Lakshan, arms crossed, in a blue polo shirt" width="900" height="900" />
        </div>
        <span className="pod__orbit" aria-hidden="true"><i /></span>
      </Reveal>
      <div>
        <h2 className="title"><Decode text="The human in the forest" /></h2>
        <Reveal>
          <p className="lead">
            I like software that is clear to use and dependable underneath. I work
            across the whole web stack, from React interfaces to Spring Boot APIs
            and the databases behind them.
          </p>
          <dl className="facts">
            {facts.map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

export default About;
