import { useState, type FormEvent } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { portfolioData } from '../data/portfolio';
import { SpotlightCard } from './SpotlightCard';

export function ContactSection() {
  const { profile, socials } = portfolioData;
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [dispatched, setDispatched] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = socials.email;
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[Portfolio Inquiry] ${name.trim() || 'Hello Shailesh'}`
    );
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nReply-To: ${senderEmail.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setDispatched(true);
  };

  return (
    <section id="contact" className="pt-20 sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2 text-xs tracking-[0.22em] text-[var(--accent-cyan)]">
              05 // CONTACT TERMINAL
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Initialize{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                Handshake
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            shailesh@void:~$ ./init_handshake.sh
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Direct Channels */}
          <SpotlightCard className="p-6 sm:p-8 lg:col-span-5">
            <div className="font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)]">
              DIRECT CHANNELS // {profile.location.toUpperCase()}
            </div>

            <h3 className="font-display mt-3 text-2xl font-bold tracking-tight">
              Open for Edge AI, GenAI &amp; Full-Stack Opportunities.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Reach out for AI engineering roles, collaborative research, or full-stack web builds.
            </p>

            {/* Copy Email Box */}
            <div
              className="mt-6 flex items-center justify-between gap-2 border hairline-border p-3"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
                <span className="font-mono-tech truncate text-xs text-[var(--text-primary)]">
                  {profile.email}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="font-mono-tech flex shrink-0 cursor-pointer items-center gap-1.5 border hairline-border px-2.5 py-1 text-[10px] tracking-widest text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--accent-emerald)]" />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>COPY</span>
                  </>
                )}
              </button>
            </div>

            {/* External Links */}
            <div className="mt-5 grid grid-cols-1 gap-2">
              <a
                href={socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-border px-3.5 py-2.5 text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Github className="h-4 w-4" />
                  <span>GITHUB // Shaileshkumar01</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-border px-3.5 py-2.5 text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Linkedin className="h-4 w-4" />
                  <span>LINKEDIN // Shailesh Kumar</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={socials.ieee}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-border px-3.5 py-2.5 text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>IEEE XPLORE // ICIPCN 2026</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={profile.resumePath}
                download="Shailesh_Kumar_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-strong bg-[var(--text-primary)] px-3.5 py-2.5 text-xs font-medium tracking-wider text-[var(--bg-void)] transition-opacity hover:opacity-90"
              >
                <span className="inline-flex items-center gap-2">
                  <FileDown className="h-4 w-4" />
                  <span>DOWNLOAD RESUME PDF</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </SpotlightCard>

          {/* Terminal Inquiry Form */}
          <SpotlightCard className="p-6 sm:p-8 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between border-b hairline-border pb-3">
              <span className="font-mono-tech text-[11px] tracking-widest text-[var(--accent-cyan)]">
                &gt; INIT_HANDSHAKE // MESSAGE_PAYLOAD
              </span>
              <span className="font-mono-tech text-[10px] tracking-widest text-[var(--text-muted)]">
                MAILTO RELAY
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="font-mono-tech mb-1.5 block text-[11px] tracking-widest text-[var(--text-secondary)]"
                  >
                    01 // NAME
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Recruiter / Collaborator"
                    className="w-full border hairline-border px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="font-mono-tech mb-1.5 block text-[11px] tracking-widest text-[var(--text-secondary)]"
                  >
                    02 // EMAIL
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full border hairline-border px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="font-mono-tech mb-1.5 block text-[11px] tracking-widest text-[var(--text-secondary)]"
                >
                  03 // PAYLOAD
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your team, role, or AI/Web project..."
                  className="w-full resize-none border hairline-border px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="font-mono-tech inline-flex cursor-pointer items-center gap-2 border hairline-strong bg-[var(--text-primary)] px-5 py-3 text-xs font-semibold tracking-widest text-[var(--bg-void)] transition-opacity hover:opacity-90"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>DISPATCH TRANSMISSION</span>
                </button>

                {dispatched && (
                  <span
                    role="status"
                    className="font-mono-tech text-[11px] tracking-wider text-[var(--accent-emerald)]"
                  >
                    &gt; MAIL CLIENT OPENED FOR {profile.email}
                  </span>
                )}
              </div>
            </form>
          </SpotlightCard>
        </div>
      </div>

      {/* Brutalist Footer */}
      <footer className="mt-20 border-t hairline-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 SHAILESH KUMAR</span>
            <span>·</span>
            <span>GURUGRAM, IN</span>
            <span>·</span>
            <span>MODE: {theme === 'dark' ? 'VOID_DARK' : 'PAPER_LIGHT'}</span>
          </div>

          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-cyan)]"
          >
            <span>BACK TO TOP</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </footer>
    </section>
  );
}
