import { FiArrowUpRight } from 'react-icons/fi';
import ProjectCards from './ProjectCards';
import Rise from './Rise';
import { further, projects } from '../content';

const COUNT = ['No', 'One', 'Two', 'Three', 'Four'];
const many = (n, word) => `${n} ${word}${n === 'One' || n === 'one' ? '' : 's'}`;

function Projects() {
  const count = COUNT[projects.length];
  return (
    <section id="projects" aria-label="Projects">
      <Rise className="shell projects__intro">
        <h2>{many(count, 'island')}, {many(count.toLowerCase(), 'project')}</h2>
        <p className="lead">Drag an island to turn what grows on it.</p>
      </Rise>
      {projects.map((project, index) => <ProjectCards key={index} index={index} {...project} />)}
      <div className="further shell" data-stop="further">
        {further.length > 0 && <Rise>
          <h3>Further out</h3>
          <ul>
            {further.map((item) => (
              <li key={item.title}>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  <span className="further__title">{item.title} <FiArrowUpRight aria-hidden="true" /></span>
                  <span>{item.description}</span>
                  <span className="further__stack">{item.stack}</span>
                </a>
              </li>
            ))}
          </ul>
        </Rise>}
      </div>
    </section>
  );
}

export default Projects;
