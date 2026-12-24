import Rise from './Rise';
import { journey } from '../content';

function JourneyTimeline() {
  return (
    <section id="journey" aria-labelledby="journey-title">
      <Rise className="shell journey__intro"><h2 id="journey-title">The path so far</h2></Rise>
      <ol>
        {journey.map((stop, i) => (
          <li key={stop.when} className="place place--low shell" data-stop={`journey${i}`} style={{ '--accent': stop.color }}>
            <Rise className="place__text journey__stop">
              <p className="journey__when">{stop.when}</p>
              <h3>{stop.role}</h3>
              <p className="journey__place">{stop.place}</p>
              <p>{stop.text}</p>
            </Rise>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default JourneyTimeline;
