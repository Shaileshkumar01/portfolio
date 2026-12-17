import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExperienceSection } from './components/ExperienceSection';
import { Hero } from './components/Hero';
import { MetricsMarquee } from './components/MetricsMarquee';
import { Navbar } from './components/Navbar';
import { PortfolioChatbot } from './components/PortfolioChatbot';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { ThemeProvider } from './context/ThemeContext';
import type { Project } from './data/portfolio';

function PortfolioShell() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      prevent: (node) => Boolean(node.closest('[data-lenis-prevent], [role="dialog"]')),
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedProject) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedProject]);

  return (
    <>
      <div className="relative min-h-screen">
        <div className="void-noise" aria-hidden="true" />
        <Navbar />
        <main>
          <Hero />
          <MetricsMarquee />
          <ProjectsSection onSelectProject={setSelectedProject} />
          <ExperienceSection />
          <SkillsSection />
          <ContactSection />
        </main>
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      </div>
      <ErrorBoundary fallback={null}>
        <PortfolioChatbot />
      </ErrorBoundary>
      <CustomCursor />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <PortfolioShell />
      </ErrorBoundary>
    </ThemeProvider>
  );
}
