import { useEffect, useState, type FormEvent } from 'react';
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
import {
  MAX_EMAIL_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  buildSafeMailtoUrl,
  validateContactPayload,
  type SanitizedContactData,
} from '../utils/contactValidation';
import { SpotlightCard } from './SpotlightCard';

type StatusState =
  | { kind: 'idle' }
  | { kind: 'success'; text: string }
  | { kind: 'mailto'; text: string }
  | { kind: 'error'; text: string; fallbackMailto?: string };

export function ContactSection() {
  const { profile, socials } = portfolioData;
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [status, setStatus] = useState<StatusState>({ kind: 'idle' });

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = socials.email;
    }
  };

  const dispatchViaWeb3Forms = async (
    accessKey: string,
    data: SanitizedContactData
  ): Promise<void> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10_000);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `[Portfolio Inquiry] ${data.name}`,
          from_name: 'Shailesh Kumar Portfolio',
          name: data.name,
          email: data.email,
          message: data.message,
          botcheck: '',
        }),
        signal: controller.signal,
      });

      const result = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Delivery service rejected the request.');
      }

      setName('');
      setSenderEmail('');
      setMessage('');
      setCooldown(30);
      setStatus({
        kind: 'success',
        text: `Message delivered to ${profile.email}.`,
      });
    } catch {
      const fallbackUrl = buildSafeMailtoUrl(profile.email, data);
      setStatus({
        kind: 'error',
        text: 'Could not reach the delivery endpoint right now.',
        fallbackMailto: fallbackUrl,
      });
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || cooldown > 0) return;

    const validation = validateContactPayload({
      name,
      email: senderEmail,
      message,
      botcheck,
    });

    if (!validation.ok) {
      setStatus({ kind: 'error', text: validation.error });
      return;
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY?.trim();
    if (accessKey) {
      setSubmitting(true);
      setStatus({ kind: 'idle' });
      await dispatchViaWeb3Forms(accessKey, validation.data);
      setSubmitting(false);
      return;
    }

    window.location.href = buildSafeMailtoUrl(profile.email, validation.data);
    setStatus({
      kind: 'mailto',
      text: `Opened your email app — or copy ${profile.email} directly.`,
    });
  };

  const hasDeliveryKey = Boolean(import.meta.env.VITE_WEB3FORMS_KEY?.trim());

  return (
    <section id="contact" className="pt-28 sm:pt-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-4 border-b hairline-border pb-6">
          <div>
            <p className="font-mono-tech mb-2.5 text-xs tracking-[0.2em] text-[var(--text-muted)]">
              04 / CONTACT
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Get in{' '}
              <span className="font-serif-editorial font-normal italic text-[var(--text-secondary)]">
                Touch
              </span>
            </h2>
          </div>
          <span className="font-mono-tech text-xs tracking-wider text-[var(--text-muted)]">
            {profile.location}
          </span>
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              {/* Architectural Portrait Header */}
              <div className="mb-8 flex items-center gap-5 border-b hairline-border pb-8">
                <div
                  className="aspect-[4/5] w-28 shrink-0 overflow-hidden border hairline-border sm:w-32"
                  style={{
                    background:
                      theme === 'dark'
                        ? 'radial-gradient(circle at 50% 28%, #26262e 0%, #111116 68%, #09090c 100%)'
                        : 'radial-gradient(circle at 50% 28%, #f2f0ea 0%, #dfdcd3 70%, #d2cec4 100%)',
                  }}
                >
                  <img
                    src={profile.portraitPath}
                    alt={profile.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div>
                  <p className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                    {profile.name}
                  </p>
                  <p className="mt-1 font-serif-editorial text-sm italic text-[var(--text-secondary)] sm:text-base">
                    Edge AI &amp; Full-Stack Developer
                  </p>
                  <p className="font-mono-tech mt-2 text-[11px] tracking-wider text-[var(--text-muted)]">
                    {profile.location}
                  </p>
                </div>
              </div>

              <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Open for Edge AI, GenAI &amp; Full-Stack Opportunities.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Reach out for software engineering or AI roles, research collaborations, or full-stack web builds.
              </p>

              {/* Copy Email Box */}
              <div
                className="mt-8 flex items-center justify-between gap-2 border hairline-border p-3.5"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                  <span className="font-mono-tech truncate text-xs text-[var(--text-primary)]">
                    {profile.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="font-mono-tech flex shrink-0 cursor-pointer items-center gap-1.5 border hairline-border px-2.5 py-1 text-[11px] tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--accent-emerald)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* External Links */}
            <div className="mt-8 grid grid-cols-1 gap-2.5">
              <a
                href={socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-border px-4 py-3 text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Github className="h-4 w-4" />
                  <span>GitHub · Shaileshkumar01</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-border px-4 py-3 text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn · Shailesh Kumar</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={socials.ieee}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-border px-4 py-3 text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4" />
                  <span>IEEE Xplore · ICIPCN 2026</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={profile.resumePath}
                download="Shailesh_Kumar_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech flex items-center justify-between border hairline-strong bg-[var(--text-primary)] px-4 py-3 text-xs font-medium tracking-wider text-[var(--bg-void)] transition-opacity hover:opacity-90"
              >
                <span className="inline-flex items-center gap-2.5">
                  <FileDown className="h-4 w-4" />
                  <span>Download Resume PDF</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Validated Inquiry Form */}
          <SpotlightCard className="p-8 sm:p-10 lg:col-span-7">
            <div className="mb-6 flex items-center justify-between border-b hairline-border pb-4">
              <span className="font-mono-tech text-xs tracking-wider text-[var(--text-primary)]">
                Send a Message
              </span>
              <span className="font-mono-tech text-[11px] tracking-wider text-[var(--text-muted)]">
                {hasDeliveryKey ? 'Direct Inbox Delivery' : 'Email Client Relay'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Hidden Honeypot against automated spam */}
              <input
                type="text"
                name="botcheck"
                value={botcheck}
                onChange={(e) => setBotcheck(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="font-mono-tech mb-2 block text-xs tracking-wider text-[var(--text-secondary)]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={MAX_NAME_LENGTH}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full border hairline-border px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="font-mono-tech mb-2 block text-xs tracking-wider text-[var(--text-secondary)]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={MAX_EMAIL_LENGTH}
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full border hairline-border px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="font-mono-tech text-xs tracking-wider text-[var(--text-secondary)]"
                  >
                    Message
                  </label>
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your team, role, or project..."
                  className="w-full resize-none border hairline-border px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting || cooldown > 0}
                  className="font-mono-tech inline-flex cursor-pointer items-center gap-2 border hairline-strong bg-[var(--text-primary)] px-6 py-3 text-xs font-semibold tracking-widest text-[var(--bg-void)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {submitting
                      ? 'Sending...'
                      : cooldown > 0
                        ? `Wait ${cooldown}s`
                        : 'Send Message'}
                  </span>
                </button>

                {status.kind === 'success' && (
                  <p
                    role="status"
                    className="font-mono-tech text-xs tracking-wide text-[var(--accent-emerald)]"
                  >
                    {status.text}
                  </p>
                )}

                {status.kind === 'mailto' && (
                  <p role="status" className="font-mono-tech text-xs text-[var(--text-secondary)]">
                    {status.text}
                  </p>
                )}

                {status.kind === 'error' && (
                  <div role="alert" className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-mono-tech text-red-500">{status.text}</span>
                    {status.fallbackMailto && (
                      <a
                        href={status.fallbackMailto}
                        className="font-mono-tech underline underline-offset-4 text-[var(--text-primary)]"
                      >
                        Open Email App Instead
                      </a>
                    )}
                  </div>
                )}
              </div>
            </form>
          </SpotlightCard>
        </div>
      </div>

      {/* Minimalist Footer */}
      <footer className="mt-24 border-t hairline-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 font-mono-tech text-xs tracking-wider text-[var(--text-muted)] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 Shailesh Kumar</span>
            <span>·</span>
            <span>{profile.location}</span>
            <span>·</span>
            <span>{theme === 'dark' ? 'Void' : 'Paper'}</span>
          </div>

          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </footer>
    </section>
  );
}
