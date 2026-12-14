import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function SpotlightCard({ children, className = '', onClick }: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className={`group relative overflow-hidden border hairline-border transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Cursor-tracking dual radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background:
            'radial-gradient(460px circle at var(--mx, 50%) var(--my, 50%), var(--spotlight-primary), var(--spotlight-secondary) 40%, transparent 72%)',
        }}
      />
      {/* Cursor-tracking subtle border highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          borderColor: 'var(--border-strong)',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
