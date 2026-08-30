import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProjectCards from './ProjectCards';
import project1 from '../assets/project-one.png';
import project2 from '../assets/project-two.png';
import project3 from '../assets/project-three.png';
import project4 from '../assets/project-four.png';

const Projects = () => {
  const [selectedPlanet, setSelectedPlanet] = useState(null);

  const projects = [
    {
      image: project1,
      title: 'Library Book Review System',
      description:
        'A comprehensive web platform for literary enthusiasts to discover, review, and organize book recommendations with a responsive catalog system.',
      role: 'Full-Stack Mission',
      techstack: 'React.js • DaisyUI • Spring Boot • MongoDB',
      link: 'https://github.com/lakshan2001sachintha/BOOKS.git',
      planetColor: '#F5C451',
      planetCode: 'PLANET-BIBLIOTHECA',
    },
    {
      image: project2,
      title: 'AI Developer Roadmap Generator',
      description:
        'An interactive AI-driven application that compiles personalized, structured developer learning paths based on user career goals.',
      role: 'AI Product Mission',
      techstack: 'Flask • React • ReactFlow • Langchain',
      link: 'https://github.com/lakshan2001sachintha/LearnFlow.git',
      planetColor: '#38BDF8',
      planetCode: 'PLANET-LEARNFLOW',
    },
    {
      image: project3,
      title: 'Food Recipes AI Generator',
      description:
        'A intelligent culinary platform powered by Google Gemini API integration, generating custom recipe options based on available ingredients.',
      role: 'AI Culinary App',
      techstack: 'Next.js • Gemini API • Tailwind CSS',
      link: 'https://github.com/lakshan2001sachintha/recipe-generator.git',
      planetColor: '#C084FC',
      planetCode: 'PLANET-CULINARY',
    },
    {
      image: project4,
      title: 'VISIT SRI LANKA Travel Portal',
      description:
        'An engaging travel experience platform guiding travelers through Sri Lanka’s prime destinations, cultural heritage, and curated itineraries.',
      role: 'Travel Platform Mission',
      techstack: 'React • Spring Boot • PostgreSQL',
      link: 'https://github.com/lakshan2001sachintha/Visit_SriLanka.git',
      planetColor: '#34D399',
      planetCode: 'PLANET-SERENDIB',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  return (
    <section id="projects" className="section-block">
      <div className="surface-card p-6 sm:p-10 lg:p-12 border-slate-800/80">
        <div className="surface-card__glow"></div>

        <div className="max-w-3xl content-grid gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="section-kicker">EXPLORED PLANETS & MISSIONS</span>
            <span className="text-xs font-mono text-[var(--star-gold)]">ORBITAL EXPEDITIONS</span>
          </div>
          <h2 className="section-title">
            Key software projects explored across the digital galaxy.
          </h2>
          <p className="section-lead">
            Each planet card represents a completed engineering mission. Click any planet to zoom in and examine the technical specifications and repository payload.
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {projects.map((project, index) => (
            <ProjectCards
              key={project.title}
              index={index}
              {...project}
              onInspect={(planet) => setSelectedPlanet(planet)}
            />
          ))}
        </motion.div>
      </div>

      {/* Planetary Zoom-In Detail Modal */}
      <AnimatePresence>
        {selectedPlanet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-[#0A0E17] border border-slate-700/80 shadow-2xl p-6 sm:p-8"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedPlanet(null)}
                className="absolute top-5 right-5 h-9 w-9 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold z-20 border border-slate-700"
              >
                ✕
              </button>

              <div className="flex items-center gap-3 text-xs font-mono text-[var(--star-cyan)] uppercase mb-3">
                <span
                  className="h-3 w-3 rounded-full animate-ping"
                  style={{ backgroundColor: selectedPlanet.planetColor }}
                ></span>
                DEEP_SPACE_INSPECTOR // {selectedPlanet.planetCode}
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold font-heading text-white">
                {selectedPlanet.title}
              </h3>

              <div className="my-4 aspect-[16/9] rounded-2xl overflow-hidden border border-slate-800 relative">
                <img
                  src={selectedPlanet.image}
                  alt={selectedPlanet.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {selectedPlanet.description}
              </p>

              <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {selectedPlanet.techstack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono text-[var(--star-gold)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex gap-3">
                  <a
                    className="button-primary px-5 py-2.5 text-xs font-mono font-bold"
                    href={selectedPlanet.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ACCESS REPOSITORY ↗
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
