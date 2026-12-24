import Rise from './Rise';
import { facts, profile } from '../content';

function About() {
  return (
    <section id="about" className="place place--right shell" data-stop="about">
      <Rise className="place__text">
        <div className="about__who">
          <img src={profile.portrait} alt={profile.name} width="900" height="900" />
          <h2>{profile.heading}</h2>
        </div>
        <p className="lead">{profile.description}</p>
        <dl className="facts">
          {facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
        </dl>
      </Rise>
    </section>
  );
}

export default About;
