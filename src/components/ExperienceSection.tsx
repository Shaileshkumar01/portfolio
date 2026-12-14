import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

export function ExperienceSection() {
  const { experience, education } = portfolioData;

  return (
    <section id="experience" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2 text-xs tracking-[0.22em] text-[var(--accent-cyan)]">
              03 // EXPERIENCE &amp; EDUCATION
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Production{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                Chronology
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            INTERNSHIPS &amp; B.TECH CSE
          </span>
        </div>

        {/* Sharp hairline-divided timeline */}
        <div className="divide-y divide-[var(--border-hairline)] border hairline-border">
          {experience.map((exp, idx) => (
            <motion.article
              key={exp.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="grid gap-6 p-6 transition-colors hover:bg-[var(--bg-surface)] sm:p-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <div className="font-mono-tech flex flex-wrap items-center gap-2 text-[11px] tracking-widest text-[var(--text-muted)]">
                  <span>{exp.index}</span>
                  <span>·</span>
                  <span>{exp.period}</span>
                </div>
                <h3 className="font-display mt-2 text-2xl font-bold tracking-tight">
                  {exp.company}
                </h3>
                <p className="mt-1 font-serif-editorial text-lg italic text-[var(--text-secondary)]">
                  {exp.role}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="font-mono-tech border border-[var(--accent-cyan)] px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-[var(--accent-cyan)]">
                    {exp.badge}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {exp.location}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-8">
                <ul className="space-y-3 border-l border-[var(--border-strong)] pl-5">
                  {exp.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {exp.stack.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-tech border hairline-border px-2.5 py-1 text-[10px] tracking-wider text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}

          {/* Education Row */}
          <div
            className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12"
            style={{ backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="lg:col-span-4">
              <div className="font-mono-tech flex items-center gap-2 text-[11px] tracking-widest text-[var(--accent-violet)]">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>EDU-01 // {education.period}</span>
              </div>
              <h3 className="font-display mt-2 text-2xl font-bold tracking-tight">
                {education.institution}
              </h3>
              <p className="font-mono-tech mt-1 text-xs text-[var(--text-muted)]">
                {education.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-8">
              <div>
                <p className="text-base font-medium text-[var(--text-primary)] sm:text-lg">
                  {education.degree}
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Focus areas: Edge Generative AI, Deep Learning, Computer Vision, and Full-Stack Web Engineering.
                </p>
              </div>
              <span className="font-mono-tech border hairline-strong px-3 py-1 text-[11px] tracking-widest text-[var(--text-primary)]">
                {education.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
