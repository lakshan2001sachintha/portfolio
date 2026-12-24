import { FiArrowUpRight, FiGithub } from 'react-icons/fi';
import Rise from './Rise';

function ProjectCards({ index, title, place, color, description, stack, image, code, demo }) {
  return (
    <article className={`place place--low shell ${index % 2 ? '' : 'place--right'}`} data-stop={`project${index}`} style={{ '--accent': color }}>
      <Rise className="place__text project">
        <img className="only-flat" src={image} alt={`${title} screenshot`} loading="lazy" />
        <h3>{title}</h3>
        {place && <p className="project__place">{place}</p>}
        <p>{description}</p>
        <ul className="stack" aria-label="Built with">{stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
        <div className="actions">
          {demo && <a className="button button--main" href={demo} target="_blank" rel="noopener noreferrer">Open {title} <FiArrowUpRight aria-hidden="true" /></a>}
          {code && <a className="button" href={code} target="_blank" rel="noopener noreferrer"><FiGithub aria-hidden="true" /> Source code</a>}
        </div>
      </Rise>
    </article>
  );
}

export default ProjectCards;
