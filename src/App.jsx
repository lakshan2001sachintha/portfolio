import { MotionConfig } from 'framer-motion';
import ForestVeil from './components/ForestVeil';
import WorldCanvas from './worlds/WorldCanvas';
import NavBar from './components/NavBar';
import Role from './components/Role';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import JourneyTimeline from './components/JourneyTimeline';
import Certification from './components/Certification';
import Footer from './components/Footer';
import './App.css';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ForestVeil />
      <WorldCanvas />
      <NavBar />
      <main>
        <Role />
        <About />
        <Skills />
        <Projects />
        <JourneyTimeline />
        <Certification />
      </main>
      <Footer />
    </MotionConfig>
  );
}

export default App;
