const HIGHLIGHTS = [
  {
    value: '~2.85 GB',
    label: 'Concurrent VRAM',
    context: 'Full-duplex Vāṇī stack on RTX 4050',
  },
  {
    value: '366–485 ms',
    label: 'Fast-Path Latency',
    context: 'OS tools · 726–911 ms grounded',
  },
  {
    value: 'ICIPCN 2026',
    label: 'IEEE Publication',
    context: 'CapsNet vs CNN plant vision paper',
  },
  {
    value: 'B.Tech 2027',
    label: 'IILM University',
    context: 'Computer Science & Engineering',
  },
];

export function MetricsMarquee() {
  return (
    <section aria-label="Key Highlights" className="border-b hairline-border py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="border-t hairline-border pt-5">
              <div className="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                {item.label}
              </div>
              <div className="font-display mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {item.value}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.context}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
