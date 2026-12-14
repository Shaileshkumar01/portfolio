import { motion } from 'framer-motion';
import { ArrowDownRight, BookOpen, FileDown, Github, Linkedin, Mail } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { MatteCeramicMonolith } from './MatteCeramicMonolith';

export function Hero() {
  const { profile, socials } = portfolioData;

  return (
    <section
      id="top"
      className="brutalist-grid-bg relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden border-b hairline-border"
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
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-95 lg:left-[24%]"
      >
        <div className="h-[380px] w-[380px] sm:h-[520px] sm:w-[520px] lg:h-[640px] lg:w-[640px]">
          <MatteCeramicMonolith />
        </div>
      </div>

      {/* Top HUD Metadata Row */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-8 sm:px-6 lg:px-8">
        <div className="font-mono-tech inline-flex items-center gap-2 border hairline-border bg-[var(--bg-card)] px-3 py-1 text-[11px] tracking-widest text-[var(--text-secondary)] backdrop-blur-sm">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          />
          <span>{profile.heroTopTag}</span>
        </div>

        <span className="font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)]">
          00 // MONOLITH
        </span>
      </div>

      {/* Main Split Brutalist Typography */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl"
        >
          <p className="font-mono-tech mb-4 text-xs uppercase tracking-[0.26em] text-[var(--accent-cyan)]">
            {profile.name} — {profile.role}
          </p>

          <h1 className="font-display text-5xl font-bold leading-[0.94] tracking-tight sm:text-7xl lg:text-[5.5rem]">
            <span className="block">{profile.heroTitlePrimary}</span>
            <span className="font-serif-editorial block font-normal italic text-[var(--text-secondary)]">
              {profile.heroTitleSecondary}
            </span>
            <span className="block">{profile.heroTitleTertiary}.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {profile.summary}
          </p>

          {/* Primary CTAs */}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#systems"
              className="font-mono-tech group inline-flex items-center gap-2 border hairline-strong bg-[var(--text-primary)] px-5 py-3 text-xs font-semibold tracking-widest text-[var(--bg-void)] transition-transform hover:-translate-y-0.5"
            >
              <span>EXPLORE SYSTEMS</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href={profile.resumePath}
              download="Shailesh_Kumar_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-tech inline-flex items-center gap-2 border hairline-border bg-[var(--bg-card)] px-5 py-3 text-xs tracking-widest text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--border-strong)]"
            >
              <FileDown className="h-4 w-4 text-[var(--accent-cyan)]" />
              <span>DOWNLOAD CV</span>
            </a>

            <a
              href="#contact"
              className="font-mono-tech inline-flex items-center gap-2 border hairline-border px-5 py-3 text-xs tracking-widest text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <span>INIT HANDSHAKE</span>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="relative z-10 border-t hairline-border bg-[color-mix(in_srgb,var(--bg-void)_75%,transparent)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-5 font-mono-tech text-[11px] tracking-wider text-[var(--text-secondary)]">
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-cyan)]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GITHUB/SHAILESHKUMAR01</span>
            </a>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-cyan)]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LINKEDIN</span>
            </a>
            <a
              href={socials.ieee}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-cyan)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>IEEE XPLORE // ICIPCN</span>
            </a>
            <a
              href={socials.email}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent-cyan)]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{profile.email}</span>
            </a>
          </div>

          <span className="font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)]">
            SCROLL TO INITIALIZE ↓
          </span>
        </div>
      </div>
    </section>
  );
}
