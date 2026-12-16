import { useEffect } from 'react';
import { ArrowUpRight, BookOpen, Github, Lock, X } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Modal Sheet */}
      <div
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        onWheel={(e) => e.stopPropagation()}
        className="relative z-10 max-h-[88vh] w-full max-w-3xl overflow-y-auto overscroll-contain border hairline-strong p-6 shadow-2xl sm:p-8"
        style={{ backgroundColor: 'var(--bg-card-solid)', color: 'var(--text-primary)' }}
      >
        <div className="flex items-start justify-between gap-4 border-b hairline-border pb-4">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent-cyan)]">
              {project.index} // {project.category} · {project.period}
            </p>
            <h3
              id="project-modal-title"
              className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {project.title}
            </h3>
            <p className="mt-1 font-serif-editorial text-base italic text-[var(--text-secondary)]">
              {project.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border hairline-border text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {project.summary}
        </p>

        {/* Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-px border hairline-border bg-[var(--border-hairline)] sm:grid-cols-3">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="p-3"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                {metric.label}
              </div>
              <div className="font-display mt-1 text-base font-semibold">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {/* Pipeline breakdown if available */}
        {project.pipeline && project.pipeline.length > 0 && (
          <div className="mt-7">
            <h4 className="font-mono-tech mb-3 text-xs tracking-widest text-[var(--text-muted)]">
              ARCHITECTURE STAGES
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
              {project.pipeline.map((stage) => (
                <div
                  key={stage.id}
                  className="border hairline-border p-3"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono-tech flex items-center justify-between text-[10px] text-[var(--accent-cyan)]">
                    <span>
                      {stage.step} // {stage.label}
                    </span>
                    <span>{stage.metric}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Highlights */}
        <div className="mt-7">
          <h4 className="font-mono-tech mb-3 text-xs tracking-widest text-[var(--text-muted)]">
            IMPLEMENTATION &amp; IMPACT
          </h4>
          <ul className="space-y-2.5 border-l border-[var(--border-strong)] pl-4">
            {project.highlights.map((item) => (
              <li
                key={item}
                className="text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Stack */}
        <div className="mt-7">
          <h4 className="font-mono-tech mb-3 text-xs tracking-widest text-[var(--text-muted)]">
            TECH STACK
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="font-mono-tech border hairline-border px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer links */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t hairline-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech inline-flex items-center gap-1.5 border hairline-strong bg-[var(--text-primary)] px-4 py-2 text-xs font-medium tracking-wider text-[var(--bg-void)]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>OPEN GITHUB REPO</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repoComingSoon && (
              <span className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3.5 py-2 text-xs tracking-wider text-[var(--text-muted)]">
                <Lock className="h-3.5 w-3.5" />
                <span>REPO // COMING SOON</span>
              </span>
            )}
            {project.paper && (
              <a
                href={project.paper}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech inline-flex items-center gap-1.5 border hairline-strong bg-[var(--text-primary)] px-4 py-2 text-xs font-medium tracking-wider text-[var(--bg-void)]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>VIEW ON IEEE XPLORE</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="font-mono-tech cursor-pointer border hairline-border px-4 py-2 text-xs tracking-wider text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            CLOSE [ESC]
          </button>
        </div>
      </div>
    </div>
  );
}
