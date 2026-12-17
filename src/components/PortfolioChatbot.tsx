import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, MessageSquare, Send, UserPlus, X } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import {
  MAX_CHAT_MESSAGE_LENGTH,
  MAX_COMPANY_LENGTH,
  MAX_LEAD_EMAIL_LENGTH,
  MAX_LEAD_NAME_LENGTH,
  MAX_TOPIC_LENGTH,
  validateLeadPayload,
} from '../utils/leadValidation';

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  leadSaved?: boolean;
}

const STARTER_PROMPTS = [
  'Tell me about Vāṇī',
  'Summarize his IEEE paper',
  "I'd like a follow-up",
];

const INITIAL_MESSAGE: UiMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi — I'm Shailesh Kumar's portfolio assistant. Ask me about his projects, internships, research, or leave your contact details for a follow-up.",
};

function renderMessageText(text: string) {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{segment}</span>;
  });
}

export function PortfolioChatbot() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'form'>('chat');
  const [messages, setMessages] = useState<UiMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Follow-up form state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadTopic, setLeadTopic] = useState('');
  const [botcheck, setBotcheck] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && mode === 'chat') {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, mode, loading]);

  useEffect(() => {
    if (open && mode === 'chat') {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, mode]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
      setChatError(`Please keep messages under ${MAX_CHAT_MESSAGE_LENGTH} characters.`);
      return;
    }

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setChatError(null);
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        leadSaved?: boolean;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || 'Assistant is currently unavailable. Please email Shailesh directly.'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply!,
          leadSaved: Boolean(data.leadSaved),
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach the assistant right now.';
      setChatError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChatSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleLeadSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formSubmitting) return;

    const recentSummary = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
      .join(' | ');

    const check = validateLeadPayload({
      name: leadName,
      email: leadEmail,
      company: leadCompany,
      topic: leadTopic,
      conversationSummary: recentSummary,
      botcheck,
    });

    if (!check.ok) {
      setFormError(check.error);
      return;
    }

    setFormSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...check.data,
          botcheck: '',
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not save your details right now.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `lead-${Date.now()}`,
          role: 'assistant',
          content: `Thanks, ${check.data.name}. Your contact details (${check.data.email}) have been saved — Shailesh will follow up on "${check.data.topic}".`,
          leadSaved: true,
        },
      ]);

      setLeadName('');
      setLeadEmail('');
      setLeadCompany('');
      setLeadTopic('');
      setMode('chat');
    } catch (err) {
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not save your details right now.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Brutalist Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Shailesh AI assistant' : 'Open Shailesh AI assistant'}
        aria-expanded={open}
        className="font-mono-tech fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2.5 border hairline-strong px-4 py-2.5 text-xs font-medium tracking-wider shadow-lg backdrop-blur-md transition-transform hover:-translate-y-0.5"
        style={{
          backgroundColor: 'var(--bg-card-solid)',
          color: 'var(--text-primary)',
        }}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: 'var(--accent-emerald)' }}
        />
        <MessageSquare className="h-3.5 w-3.5" />
        <span>{open ? 'Close AI' : 'Ask AI'}</span>
      </button>

      {/* Slide-Up Chat Drawer */}
      {open && (
        <section
          role="dialog"
          aria-label="Shailesh Kumar Portfolio Assistant"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          onWheel={(e) => e.stopPropagation()}
          className="fixed bottom-20 right-5 z-50 flex max-h-[min(34rem,calc(100vh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col border hairline-strong shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-card-solid)',
            color: 'var(--text-primary)',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b hairline-border px-4 py-3">
            <div>
              <div className="font-mono-tech flex items-center gap-2 text-xs font-semibold tracking-wider">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-emerald)' }}
                />
                <span>SHAILESH // AI</span>
              </div>
              <p className="font-mono-tech mt-0.5 text-[10px] tracking-wider text-[var(--text-muted)]">
                Portfolio &amp; Follow-Up Only
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setMode((m) => (m === 'chat' ? 'form' : 'chat'));
                }}
                className="font-mono-tech inline-flex cursor-pointer items-center gap-1 border hairline-border px-2.5 py-1 text-[10px] tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <UserPlus className="h-3 w-3" />
                <span>{mode === 'chat' ? 'Leave Info' : 'Back to Chat'}</span>
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="flex h-7 w-7 cursor-pointer items-center justify-center border hairline-border text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {mode === 'chat' ? (
            <>
              {/* Message List */}
              <div
                data-lenis-prevent
                data-lenis-prevent-wheel
                data-lenis-prevent-touch
                onWheel={(e) => e.stopPropagation()}
                className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] border px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                        msg.role === 'user'
                          ? 'hairline-strong bg-[var(--text-primary)] text-[var(--bg-void)]'
                          : 'hairline-border text-[var(--text-primary)]'
                      }`}
                      style={
                        msg.role === 'assistant'
                          ? { backgroundColor: 'var(--bg-surface)' }
                          : undefined
                      }
                    >
                      <p className="whitespace-pre-wrap break-words">
                        {renderMessageText(msg.content)}
                      </p>

                      {msg.leadSaved && (
                        <div className="font-mono-tech mt-2 inline-flex items-center gap-1 border hairline-border px-2 py-0.5 text-[10px] tracking-wider text-[var(--accent-emerald)]">
                          <Check className="h-3 w-3" />
                          <span>Saved for follow-up</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Starter Chips before first user message */}
                {messages.length === 1 && !loading && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="font-mono-tech cursor-pointer border hairline-border px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                {loading && (
                  <div className="font-mono-tech text-[11px] tracking-wider text-[var(--text-muted)]">
                    Thinking...
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="border border-red-500/40 px-3 py-2 text-xs text-red-400"
                  >
                    <p>{chatError}</p>
                    <div className="mt-1.5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setMode('form')}
                        className="font-mono-tech cursor-pointer underline underline-offset-4 text-[var(--text-primary)]"
                      >
                        Leave Follow-Up Info
                      </button>
                      <a
                        href={portfolioData.socials.email}
                        className="font-mono-tech underline underline-offset-4 text-[var(--text-primary)]"
                      >
                        Email Directly
                      </a>
                    </div>
                  </div>
                )}

                <div ref={listEndRef} />
              </div>

              {/* Chat Input */}
              <form
                onSubmit={handleChatSubmit}
                className="flex items-center gap-2 border-t hairline-border p-3"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  maxLength={MAX_CHAT_MESSAGE_LENGTH}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about Shailesh or request follow-up..."
                  aria-label="Ask Shailesh's assistant"
                  className="min-w-0 flex-1 border hairline-border px-3 py-2 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
                <button
                  type="submit"
                  disabled={loading || input.trim().length === 0}
                  aria-label="Send message"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border hairline-strong bg-[var(--text-primary)] text-[var(--bg-void)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          ) : (
            /* Quick Follow-Up Form */
            <form
              onSubmit={handleLeadSubmit}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4"
              noValidate
            >
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Leave your details and Shailesh will reach out directly.
              </p>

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

              <div>
                <label
                  htmlFor="lead-name"
                  className="font-mono-tech mb-1 block text-[11px] tracking-wider text-[var(--text-secondary)]"
                >
                  Name *
                </label>
                <input
                  id="lead-name"
                  type="text"
                  required
                  maxLength={MAX_LEAD_NAME_LENGTH}
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your name"
                  className="w-full border hairline-border px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="lead-email"
                  className="font-mono-tech mb-1 block text-[11px] tracking-wider text-[var(--text-secondary)]"
                >
                  Email *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  maxLength={MAX_LEAD_EMAIL_LENGTH}
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full border hairline-border px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="lead-company"
                  className="font-mono-tech mb-1 block text-[11px] tracking-wider text-[var(--text-secondary)]"
                >
                  Company (optional)
                </label>
                <input
                  id="lead-company"
                  type="text"
                  maxLength={MAX_COMPANY_LENGTH}
                  value={leadCompany}
                  onChange={(e) => setLeadCompany(e.target.value)}
                  placeholder="Organization"
                  className="w-full border hairline-border px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="lead-topic"
                  className="font-mono-tech mb-1 block text-[11px] tracking-wider text-[var(--text-secondary)]"
                >
                  What would you like to discuss? *
                </label>
                <textarea
                  id="lead-topic"
                  rows={3}
                  required
                  maxLength={MAX_TOPIC_LENGTH}
                  value={leadTopic}
                  onChange={(e) => setLeadTopic(e.target.value)}
                  placeholder="Role, collaboration, or project details..."
                  className="w-full resize-none border hairline-border px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                />
              </div>

              {formError && (
                <p role="alert" className="font-mono-tech text-[11px] text-red-400">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={formSubmitting}
                className="font-mono-tech w-full cursor-pointer border hairline-strong bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold tracking-wider text-[var(--bg-void)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {formSubmitting ? 'Saving...' : 'Save Contact for Follow-Up'}
              </button>
            </form>
          )}
        </section>
      )}
    </>
  );
}
