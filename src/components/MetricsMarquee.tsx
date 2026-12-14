import { portfolioData } from '../data/portfolio';

export function MetricsMarquee() {
  const { metrics, marqueeItems } = portfolioData;
  const repeatedItems = [...marqueeItems, ...marqueeItems];

  return (
    <section aria-label="Key Engineering Benchmarks" className="border-b hairline-border">
      {/* 4-column brutalist hairline metrics bar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {metrics.map((item) => (
            <div key={item.index} className="px-4 py-7 sm:px-6">
              <div className="font-mono-tech mb-2 flex items-center justify-between text-[11px] tracking-widest text-[var(--text-muted)]">
                <span>{item.index}</span>
                <span>{item.label}</span>
              </div>
              <div className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {item.value}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.context}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Kinetic Domain Marquee */}
      <div
        className="border-t hairline-border py-3"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="marquee-wrapper">
          <div className="marquee-track">
            {repeatedItems.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="font-mono-tech flex items-center gap-6 px-5 text-xs tracking-[0.2em] text-[var(--text-secondary)]"
              >
                <span>{item}</span>
                <span className="text-[var(--accent-cyan)]">◆</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
