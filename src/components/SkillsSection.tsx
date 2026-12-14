import { motion } from 'framer-motion';
import { portfolioData } from '../data/portfolio';
import { SpotlightCard } from './SpotlightCard';

export function SkillsSection() {
  return (
    <section id="stack" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2 text-xs tracking-[0.22em] text-[var(--accent-cyan)]">
              04 // TECHNICAL MATRIX
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Core Stack{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                &amp; Capabilities
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            4 DOMAINS // PRODUCTION READY
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {portfolioData.skillGroups.map((group, idx) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <SpotlightCard className="h-full p-6 sm:p-7">
                <div className="flex items-center justify-between border-b hairline-border pb-3">
                  <span className="font-mono-tech text-[11px] tracking-widest text-[var(--accent-cyan)]">
                    {group.index}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    [{group.skills.length}]
                  </span>
                </div>

                <h3 className="font-display mt-4 text-xl font-bold tracking-tight sm:text-2xl">
                  {group.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                  {group.subtitle}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="font-mono-tech border hairline-border px-2.5 py-1.5 text-xs tracking-wide text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)]"
                      style={{ backgroundColor: 'var(--bg-surface)' }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
