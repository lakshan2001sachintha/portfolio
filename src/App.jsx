import React from 'react';
import { motion } from 'framer-motion';
import Starfield from './components/Starfield';
import MeteorShower from './components/MeteorShower';
import NavBar from './components/NavBar';
import Role from './components/Role';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import JourneyTimeline from './components/JourneyTimeline';
import Certification from './components/Certification';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import './App.css';

function App() {
  return (
    <div className="min-h-screen relative overflow-hidden portfolio-page">
      {/* Canvas Twinkling Starfield with Parallax & Stardust Trail */}
      <Starfield />

      {/* Radial Nebula Background Flares */}
      <MeteorShower />

      <div className="portfolio-container">
        {/* Mission Control Top Navigation */}
        <NavBar />

        <motion.main
          className="site-shell"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Section 1: Launch (Hero) */}
          <Role />

          {/* Section 2: Origin Story (About) */}
          <About />

          {/* Section 3: Constellation of Skills (Skills) */}
          <Skills />

          {/* Section 4: Explored Planets / Missions (Projects) */}
          <Projects />

          {/* Section 5: Journey Through the Cosmos (Experience Timeline) */}
          <JourneyTimeline />

          {/* Section 6: Star Credentials (Certifications) */}
          <Certification />
        </motion.main>

        {/* Section 7: Send a Transmission (Contact) & Outpost Footer */}
        <Footer />
      </div>

      {/* Return to Launch Orbit Floating Button */}
      <ScrollToTop />
    </div>
  );
}

export default App;
