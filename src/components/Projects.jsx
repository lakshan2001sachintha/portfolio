import { FiArrowUpRight } from 'react-icons/fi';
import Decode from './Decode';
import ProjectCards from './ProjectCards';
import Reveal from './Reveal';
import books from '../assets/web/project-books.webp';
import learnflow from '../assets/web/project-learnflow.webp';
import recipes from '../assets/web/project-recipes.webp';
import sriLanka from '../assets/web/project-srilanka.webp';

const github = 'https://github.com/lakshan2001sachintha';

const projects = [
  {
    world: 'network',
    planet: 'A dark ocean where every current is a connection',
    color: '#38BDF8',
    title: 'LearnFlow',
    description:
      'An AI roadmap generator for developers. Tell it your career goal and it lays out a personal learning path as an interactive map.',
    stack: ['Flask', 'React', 'ReactFlow', 'LangChain'],
    image: learnflow,
    code: `${github}/LearnFlow`,
  },
  {
    world: 'library',
    planet: 'A crust stacked like pages, written over ages',
    color: '#F5C451',
    title: 'Books',
    description:
      'A library review platform where readers discover, review and organise books in a responsive catalogue.',
    stack: ['React', 'DaisyUI', 'Spring Boot', 'MongoDB'],
    image: books,
    code: `${github}/BOOKS`,
    demo: 'https://books-umber-eta.vercel.app',
  },
  {
    world: 'ember',
    planet: 'Always simmering, with heat under every crack',
    color: '#C084FC',
    title: 'Recipe Generator',
    description:
      'List what is in your kitchen and get recipes back. Built on the Google Gemini API.',
    stack: ['Next.js', 'Gemini API', 'Tailwind CSS'],
    image: recipes,
    code: `${github}/recipe-generator`,
    demo: 'https://recipe-generator-xi-rust.vercel.app',
  },
  {
    world: 'island',
    planet: 'Warm seas, green islands and one small moon',
    color: '#34D399',
    title: 'Visit Sri Lanka',
    description:
      'A travel guide to Sri Lanka’s destinations and culture, with curated itineraries.',
    stack: ['React', 'Spring Boot', 'PostgreSQL'],
    image: sriLanka,
    code: `${github}/Visit_SriLanka`,
    demo: 'https://visit-sri-lanka-ivory.vercel.app',
  },
];

const more = [
  {
    title: 'Digital Insurance Need Analysis System',
    description: 'Client management, digital forms, reports and multilingual support for insurance advisors. Group project.',
    stack: 'Next.js, Supabase, PostgreSQL',
    href: `${github}/Needalyze`,
  },
  {
    title: 'Library Management System',
    description: 'Book management with full CRUD and analytics on reading trends.',
    stack: 'ASP.NET, TypeScript, Tailwind CSS',
    href: `${github}/library-system-frontend`,
  },
];

function Projects() {
  return (
    <section id="projects" data-zone="sky" className="section">
      <div className="shell projects__intro">
        <h2 className="title"><Decode text="Each project is its own moon" /></h2>
        <Reveal><p className="lead">Look up. Drag a moon to spin it.</p></Reveal>
      </div>

      {projects.map((project, index) => (
        <ProjectCards key={project.title} flip={index % 2 === 1} {...project} />
      ))}

      <div className="shell">
        <Reveal>
          <h3 className="subtitle">Further out</h3>
          <ul className="more">
            {more.map((item) => (
              <li key={item.title}>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  <span className="more__title">{item.title}</span>
                  <span className="more__text">{item.description}</span>
                  <span className="more__stack">{item.stack}</span>
                  <FiArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export default Projects;
