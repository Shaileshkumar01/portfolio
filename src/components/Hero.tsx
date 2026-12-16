import { motion } from 'framer-motion';
import { ArrowDownRight, BookOpen, FileDown, Github, Linkedin, Mail } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { ErrorBoundary } from './ErrorBoundary';
import { MatteCeramicMonolith } from './MatteCeramicMonolith';

export function Hero() {
  const { profile, socials } = portfolioData;

  return (
    <section
      id="top"
      className="brutalist-grid-bg relative flex min-h-[calc(100vh-3.5rem)] items-center overflow-hidden border-b hairline-border"
    >
      {/* Ambient Monochrome Studio Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, var(--spotlight-primary) 0%, var(--spotlight-secondary) 45%, transparent 72%)',
        }}
      />

      {/* Matte Ceramic Monolith 3D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-85 lg:left-[26%]"
      >
        <div className="h-[360px] w-[360px] sm:h-[500px] sm:w-[500px] lg:h-[620px] lg:w-[620px]">
          <ErrorBoundary minimal>
            <MatteCeramicMonolith />
          </ErrorBoundary>
        </div>
      </div>

      {/* Main Centered Editorial Composition */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="font-mono-tech mb-6 inline-flex items-center gap-2.5 text-xs tracking-wider text-[var(--text-secondary)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-emerald)' }}
            />
            <span>Open to AI &amp; Full-Stack Roles · {profile.location}</span>
          </p>

          <h1 className="font-display text-6xl font-bold leading-[0.88] tracking-[-0.04em] text-[var(--text-primary)] sm:text-8xl lg:text-[6.75rem]">
            <span className="block">SHAILESH</span>
            <span className="block">KUMAR</span>
          </h1>

          <p className="mt-6 font-serif-editorial text-2xl italic text-[var(--text-secondary)] sm:text-3xl">
            Edge AI Architect &amp; Full-Stack Developer
          </p>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--text-secondary)]">
            {profile.summary}
          </p>

          {/* Two Primary CTAs */}
          <div className="mt-10 flex flex-wrap items-center gap-3.5">
            <a
              href="#systems"
              className="font-mono-tech group inline-flex items-center gap-2 border hairline-strong bg-[var(--text-primary)] px-6 py-3.5 text-xs font-semibold tracking-widest text-[var(--bg-void)] transition-transform hover:-translate-y-0.5"
            >
              <span>Selected Work</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href={profile.resumePath}
              download="Shailesh_Kumar_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-tech inline-flex items-center gap-2 border hairline-border bg-[var(--bg-card)] px-6 py-3.5 text-xs tracking-widest text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--border-strong)]"
            >
              <FileDown className="h-4 w-4" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Minimalist Social Row */}
          <div className="mt-12 flex flex-wrap items-center gap-6 font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
            <a
              href={socials.ieee}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>IEEE Paper</span>
            </a>
            <a
              href={socials.email}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{profile.email}</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
