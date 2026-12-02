import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Education } from './components/Education';
import { LeadershipResearch } from './components/LeadershipResearch';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ScrollProgress } from './components/ScrollProgress';
import { KonamiCode } from './components/KonamiCode';
import { ToastProvider } from './components/Toast';

function App() {
  return (
    <ToastProvider>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <div className="frame">
        <Navbar />
        <main id="main-content">
          <Hero />
          <Projects />
          <Skills />
          <About />
          <Education />
          <LeadershipResearch />
          <Contact />
        </main>
        <Footer />
      </div>
      <KonamiCode />
    </ToastProvider>
  );
}

export default App;
