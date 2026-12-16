import { motion } from 'framer-motion';
import { portfolioData } from '../data/portfolio';

export function SkillsSection() {
  return (
    <section id="stack" className="border-b hairline-border py-28 sm:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2.5 text-xs tracking-[0.2em] text-[var(--text-muted)]">
              03 / CORE STACK
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Tools{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                &amp; Capabilities
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            4 Disciplines
          </span>
        </div>

        {/* Airy 4-Column Typographic Brutalist Index */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {portfolioData.skillGroups.map((group, idx) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="border-t hairline-strong pt-6"
            >
              <span className="font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)]">
                0{idx + 1}
              </span>
              <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-[var(--text-primary)]">
                {group.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {group.subtitle}
              </p>

              <ul className="mt-6 space-y-2 border-t hairline-border pt-5">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="font-mono-tech text-xs tracking-wide text-[var(--text-secondary)]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
