import Rise from './Rise';
import { journey, settings } from '../content';

function JourneyTimeline() {
  return (
    <section id="journey" aria-labelledby="journey-title">
      <Rise className="shell journey__intro"><h2 id="journey-title">{settings.journeyHeading}</h2></Rise>
      <ol>
        {journey.map((stop, i) => (
          <li key={i} className="place place--low shell" data-stop={i < 3 ? `journey${i}` : undefined} style={{ '--accent': stop.color }}>
            <Rise className="place__text journey__stop">
              <p className="journey__when">{stop.when}</p>
              <h3>{stop.role}</h3>
              <p className="journey__place">{stop.place}</p>
              <p>{stop.text}</p>
              {stop.stack.length > 0 && <ul className="stack" aria-label="Worked with">{stop.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>}
            </Rise>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default JourneyTimeline;
