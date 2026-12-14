import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Cpu, Github, Lock, Terminal } from 'lucide-react';
import { portfolioData, type Project } from '../data/portfolio';
import { SpotlightCard } from './SpotlightCard';

interface ProjectsSectionProps {
  onSelectProject: (project: Project) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const flagship = portfolioData.projects[0];
  const secondary = portfolioData.projects.slice(1);
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const activeStage = flagship.pipeline?.[activeStageIdx];

  return (
    <section id="systems" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2 text-xs tracking-[0.22em] text-[var(--accent-cyan)]">
              02 // SELECTED SYSTEMS &amp; RESEARCH
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Engineered Systems{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                &amp; Published Work
              </span>
            </h2>
          </div>
          <p className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            CLICK ANY ARCHITECTURE NODE OR CARD TO INSPECT
          </p>
        </div>

        {/* Flagship Full-Width Feature: Vāṇī */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
        >
          <SpotlightCard className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline-border pb-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono-tech border hairline-strong px-2.5 py-1 text-[11px] font-semibold tracking-widest text-[var(--accent-cyan)]">
                  {flagship.index} // {flagship.statusTag}
                </span>
                <span className="font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)]">
                  {flagship.category} · {flagship.period}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {flagship.github && (
                  <a
                    href={flagship.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-[11px] tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent-cyan)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>SOURCE REPO</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onSelectProject(flagship)}
                  className="font-mono-tech inline-flex cursor-pointer items-center gap-1.5 border hairline-strong bg-[var(--text-primary)] px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[var(--bg-void)] transition-opacity hover:opacity-90"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>INSPECT ARCHITECTURE</span>
                </button>
              </div>
            </div>

            <div className="mt-7 grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {flagship.title}
                </h3>
                <p className="mt-2 font-serif-editorial text-lg italic text-[var(--text-secondary)]">
                  {flagship.subtitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {flagship.summary}
                </p>

                {/* Benchmark Grid */}
                <div className="mt-6 grid grid-cols-2 gap-px border hairline-border bg-[var(--border-hairline)] sm:grid-cols-3">
                  {flagship.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="p-3"
                      style={{ backgroundColor: 'var(--bg-card-solid)' }}
                    >
                      <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {metric.label}
                      </div>
                      <div className="font-display mt-1 text-base font-semibold text-[var(--text-primary)]">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive 6-Stage Voice-to-Voice Edge Pipeline */}
              <div className="lg:col-span-6">
                <div
                  className="border hairline-border p-4 sm:p-5"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono-tech flex items-center gap-1.5 text-[11px] tracking-widest text-[var(--accent-cyan)]">
                      <Cpu className="h-3.5 w-3.5" />
                      <span>INTERACTIVE FULL-DUPLEX PIPELINE</span>
                    </span>
                    <span className="font-mono-tech text-[10px] tracking-wider text-[var(--text-muted)]">
                      3-THREAD PRODUCER-CONSUMER
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {flagship.pipeline?.map((stage, idx) => {
                      const isActive = idx === activeStageIdx;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveStageIdx(idx)}
                          onMouseEnter={() => setActiveStageIdx(idx)}
                          className={`cursor-pointer border p-2.5 text-left transition-all ${
                            isActive
                              ? 'border-[var(--accent-cyan)] bg-[var(--bg-card-solid)]'
                              : 'hairline-border hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="font-mono-tech flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                            <span>{stage.step}</span>
                            <span
                              className={isActive ? 'text-[var(--accent-cyan)]' : ''}
                            >
                              {stage.metric}
                            </span>
                          </div>
                          <div className="font-display mt-1 text-xs font-semibold text-[var(--text-primary)]">
                            {stage.label}
                          </div>
                          <div className="font-mono-tech mt-0.5 truncate text-[10px] text-[var(--text-secondary)]">
                            {stage.tech}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeStage && (
                    <div
                      className="mt-3 border-t hairline-border pt-3"
                      aria-live="polite"
                    >
                      <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-cyan)]">
                        STAGE {activeStage.step} // {activeStage.label} ({activeStage.metric})
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {activeStage.detail}
                      </p>
                    </div>
                  )}
                </div>

                {/* Stack tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {flagship.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech border hairline-border px-2 py-1 text-[10px] tracking-wider text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Secondary Projects Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {secondary.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b hairline-border pb-4">
                    <span className="font-mono-tech text-[11px] tracking-widest text-[var(--accent-violet)]">
                      {project.index} // {project.statusTag}
                    </span>
                    <span className="font-mono-tech text-[11px] tracking-wider text-[var(--text-muted)]">
                      {project.period}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-2xl font-bold tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 font-serif-editorial text-base italic text-[var(--text-secondary)]">
                    {project.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.summary}
                  </p>

                  <ul className="mt-5 space-y-2 border-l border-[var(--border-strong)] pl-4">
                    {project.highlights.slice(0, 2).map((bullet) => (
                      <li
                        key={bullet}
                        className="text-xs leading-relaxed text-[var(--text-secondary)]"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7">
                  <div className="mb-5 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech border hairline-border px-2 py-1 text-[10px] tracking-wider text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t hairline-border pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-[11px] tracking-wider text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>REPO</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {project.repoComingSoon && (
                        <span
                          title="Repository not pushed yet"
                          className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-[11px] tracking-wider text-[var(--text-muted)] opacity-80"
                        >
                          <Lock className="h-3 w-3" />
                          <span>REPO // COMING SOON</span>
                        </span>
                      )}

                      {project.paper && (
                        <a
                          href={project.paper}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-tech inline-flex items-center gap-1.5 border hairline-border px-3 py-1.5 text-[11px] tracking-wider text-[var(--accent-cyan)] transition-colors hover:border-[var(--accent-cyan)]"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>IEEE XPLORE</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="font-mono-tech cursor-pointer text-[11px] font-medium tracking-widest text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent-cyan)]"
                    >
                      {project.paper ? 'INSPECT PAPER →' : 'INSPECT ARCHITECTURE →'}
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
