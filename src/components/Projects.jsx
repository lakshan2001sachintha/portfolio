import { FiArrowUpRight } from 'react-icons/fi';
import ProjectCards from './ProjectCards';
import Rise from './Rise';
import { further, projects } from '../content';

function Projects() {
  return (
    <section id="projects" aria-label="Projects">
      <Rise className="shell projects__intro">
        <h2>Four islands, four projects</h2>
        <p className="lead">Drag an island to turn what grows on it.</p>
      </Rise>
      {projects.map((project, index) => <ProjectCards key={project.title} index={index} {...project} />)}
      <div className="further shell" data-stop="further">
        <Rise>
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
        </Rise>
      </div>
    </section>
  );
}

export default Projects;
