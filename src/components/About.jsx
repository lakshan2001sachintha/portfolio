import Rise from './Rise';
import { facts } from '../content';
import portrait from '../assets/web/portrait.webp';

function About() {
  return (
    <section id="about" className="place place--right shell" data-stop="about">
      <Rise className="place__text">
        <div className="about__who">
          <img src={portrait} alt="Sachintha Lakshan" width="900" height="900" />
          <h2>The human in the forest</h2>
        </div>
        <p className="lead">I like software that is clear to use and dependable underneath. I work across the whole web stack, from React interfaces to Spring Boot APIs and the databases behind them.</p>
        <dl className="facts">
          {facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
        </dl>
      </Rise>
    </section>
  );
}

export default About;
