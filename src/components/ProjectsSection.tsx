import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Cpu, Github, Lock, Terminal } from 'lucide-react';
import { portfolioData, type Project } from '../data/portfolio';
import { SpotlightCard } from './SpotlightCard';

interface ProjectsSectionProps {
  onSelectProject: (project: Project) => void;
}

const FLAGSHIP_KEY_METRICS = [
  { label: 'VRAM', value: '~2.85 GB' },
  { label: 'OS Turnaround', value: '366–485 ms' },
  { label: 'Validation', value: '64-Test Suite' },
];

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const flagship = portfolioData.projects[0];
  const secondary = portfolioData.projects.slice(1);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const activeStage = flagship.pipeline?.[activeStageIdx];

  return (
    <section id="systems" className="border-b hairline-border py-28 sm:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-16 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2.5 text-xs tracking-[0.2em] text-[var(--text-muted)]">
              01 / SELECTED WORK
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Engineered Systems{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                &amp; Research
              </span>
            </h2>
          </div>
          <p className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            Click any card to inspect full architecture
          </p>
        </div>

        {/* Flagship Full-Width Feature: Vāṇī */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
        >
          <SpotlightCard className="p-8 sm:p-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-6">
              <span className="font-mono-tech text-xs tracking-widest text-[var(--text-muted)]">
                01 · MAJOR PROJECT · {flagship.period}
              </span>

              <div className="flex flex-wrap items-center gap-3">
                {flagship.github && (
                  <a
                    href={flagship.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3.5 py-2 text-xs tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Source Repo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onSelectProject(flagship)}
                  className="font-mono-tech inline-flex cursor-pointer items-center gap-1.5 border hairline-strong bg-[var(--text-primary)] px-4 py-2 text-xs font-medium tracking-wider text-[var(--bg-void)] transition-opacity hover:opacity-90"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Inspect Architecture</span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-12 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <h3 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
                    {flagship.title}
                  </h3>
                  <p className="mt-2.5 font-serif-editorial text-lg italic text-[var(--text-secondary)]">
                    {flagship.subtitle}
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {flagship.summary}
                  </p>
                </div>

                {/* Clean 3-Stat Inline Strip */}
                <div className="mt-8 grid grid-cols-3 gap-6 border-t hairline-border pt-6">
                  {FLAGSHIP_KEY_METRICS.map((metric) => (
                    <div key={metric.label}>
                      <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        {metric.label}
                      </div>
                      <div className="font-display mt-1 text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive 6-Stage Voice-to-Voice Edge Pipeline */}
              <div className="lg:col-span-6">
                <div
                  className="border hairline-border p-5 sm:p-6"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono-tech flex items-center gap-1.5 text-[11px] tracking-widest text-[var(--text-primary)]">
                      <Cpu className="h-3.5 w-3.5" />
                      <span>FULL-DUPLEX EDGE PIPELINE</span>
                    </span>
                    <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                      Interactive
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {flagship.pipeline?.map((stage, idx) => {
                      const isActive = idx === activeStageIdx;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveStageIdx(idx)}
                          onMouseEnter={() => setActiveStageIdx(idx)}
                          className={`cursor-pointer border p-3 text-left transition-all ${
                            isActive
                              ? 'hairline-strong bg-[var(--bg-card-solid)]'
                              : 'hairline-border hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="font-mono-tech flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                            <span>{stage.step}</span>
                            <span
                              className={isActive ? 'text-[var(--text-primary)]' : ''}
                            >
                              {stage.metric}
                            </span>
                          </div>
                          <div className="font-display mt-1.5 text-xs font-semibold text-[var(--text-primary)]">
                            {stage.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeStage && (
                    <div
                      className="mt-4 border-t hairline-border pt-4"
                      aria-live="polite"
                    >
                      <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-primary)]">
                        {activeStage.step} · {activeStage.label} ({activeStage.tech})
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {activeStage.detail}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Secondary Projects Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {secondary.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-8 sm:p-10">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b hairline-border pb-4">
                    <span className="font-mono-tech text-xs tracking-widest text-[var(--text-muted)]">
                      {project.index} · {project.category}
                    </span>
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      {project.period}
                    </span>
                  </div>

                  <h3 className="font-display mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mt-2 font-serif-editorial text-base italic text-[var(--text-secondary)]">
                    {project.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-8">
                  <div className="mb-6 flex flex-wrap gap-2">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech border hairline-border px-2.5 py-1 text-[11px] tracking-wide text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t hairline-border pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-xs tracking-wider text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Repo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {project.repoComingSoon && (
                        <span
                          title="Repository not pushed yet"
                          className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-xs tracking-wider text-[var(--text-muted)]"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Repo Coming Soon</span>
                        </span>
                      )}

                      {project.paper && (
                        <a
                          href={project.paper}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-xs tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>IEEE Xplore</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="font-mono-tech cursor-pointer text-xs font-medium tracking-wider text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-opacity hover:opacity-75"
                    >
                      {project.paper ? 'Inspect Paper →' : 'Inspect Details →'}
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
