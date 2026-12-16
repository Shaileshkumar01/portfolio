import { useEffect, useState } from 'react';
import { FileDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { portfolioData } from '../data/portfolio';

const NAV_LINKS = [
  { label: 'Work', href: '#systems' },
  { label: 'Experience', href: '#experience' },
  { label: 'Stack', href: '#stack' },
  { label: 'Contact', href: '#contact' },
];

function formatIstClock(): string {
  const timePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  return `${timePart} IST · Gurugram`;
}

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [clock, setClock] = useState<string>(() => formatIstClock());
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatIstClock());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 border-b hairline-border backdrop-blur-md transition-colors duration-300"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-void) 84%, transparent)' }}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Prominent Name & Calm IST Location */}
        <div className="flex items-center gap-4">
          <a
            href="#top"
            className="font-display text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-75"
          >
            SHAILESH KUMAR
          </a>
          <span className="hidden h-3.5 w-px bg-[var(--border-hairline)] sm:block" />
          <div className="hidden items-center gap-2 font-mono-tech text-[11px] tracking-wide text-[var(--text-muted)] sm:flex">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-emerald)' }}
            />
            <span>{clock}</span>
          </div>
        </div>

        {/* Center: Clean Navigation Links */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono-tech text-xs tracking-wider text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Theme Toggle + Resume Download */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light paper' : 'dark void'} theme`}
            aria-pressed={theme === 'light'}
            className="font-mono-tech flex cursor-pointer items-center gap-1.5 border hairline-border px-2.5 py-1.5 text-[11px] tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Paper</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Void</span>
              </>
            )}
          </button>

          <a
            href={portfolioData.profile.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            download="Shailesh_Kumar_Resume.pdf"
            className="font-mono-tech flex items-center gap-1.5 border hairline-strong bg-[var(--text-primary)] px-3 py-1.5 text-[11px] font-medium tracking-wider text-[var(--bg-void)] transition-opacity hover:opacity-90"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border hairline-border text-[var(--text-primary)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="border-t hairline-border px-4 py-4 md:hidden"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="mb-3 flex items-center gap-2 font-mono-tech text-[11px] text-[var(--text-muted)]">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-emerald)' }}
            />
            <span>{clock}</span>
          </div>
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-[var(--border-hairline)]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-mono-tech py-3 text-xs tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
