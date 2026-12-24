import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import Rise from './Rise';
import { certificates, settings } from '../content';
import { effects } from '../sound/soundscape';
import { setState, useStore } from '../world/store';

function Certification() {
  const index = useStore((s) => s.certificate); const chosen = certificates[index];
  const show = (i) => { const next = (i + certificates.length) % certificates.length; setState({ certificate: next }); effects.touch(next + 2); };

  return (
    <section id="certifications" className="place place--low shell" data-stop="certifications">
      <Rise className="place__text">
        <h2>{settings.certificatesHeading}</h2>
        <div className="artifact" aria-live="polite">
          <img className="only-flat" src={chosen.image} alt={`${chosen.title} certificate`} />
          <h3>{chosen.title}</h3>
          <p className="artifact__issuer">{chosen.issuer}{chosen.date && `, ${chosen.date}`}</p>
          {chosen.form && <p>{chosen.form}</p>}
        </div>
        <div className="actions">
          <a className="button button--main" href={chosen.link} target="_blank" rel="noopener noreferrer">View credential <FiArrowUpRight aria-hidden="true" /></a>
          <button type="button" className="button button--round" onClick={() => show(index - 1)} aria-label="Previous certificate"><FiArrowLeft /></button>
          <button type="button" className="button button--round" onClick={() => show(index + 1)} aria-label="Next certificate"><FiArrowRight /></button>
        </div>
        <ul className="artifact__all">
          {certificates.map((item, i) => (
            <li key={i}><button type="button" aria-pressed={i === index} onClick={() => show(i)}><span>{item.title}</span><span>{item.issuer}</span></button></li>
          ))}
        </ul>
      </Rise>
    </section>
  );
}

export default Certification;
