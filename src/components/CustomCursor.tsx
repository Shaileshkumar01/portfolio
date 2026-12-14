import { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'large' | 'text' | 'input';

const VARIANT_STYLES: Record<CursorVariant, { size: number; opacity: number }> = {
  default: { size: 18, opacity: 1 },
  large: { size: 76, opacity: 1 },
  text: { size: 48, opacity: 1 },
  input: { size: 10, opacity: 0.55 },
};

function resolveVariant(target: EventTarget | null): CursorVariant {
  if (!(target instanceof Element)) return 'default';
  if (target.closest('input, textarea, select')) return 'input';
  if (target.closest('h1, h2, h3, h4, a, button, [role="button"], [data-cursor="large"]')) {
    return 'large';
  }
  if (target.closest('p, li, blockquote, label, [data-cursor="text"]')) return 'text';
  return 'default';
}

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [pressed, setPressed] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ tx: -100, ty: -100, cx: -100, cy: -100, initialized: false });
  const visibleRef = useRef(false);
  const variantRef = useRef<CursorVariant>('default');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse =
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(hover: none)').matches;
    if (isCoarse) return;

    setEnabled(true);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lerpFactor = prefersReducedMotion ? 1 : 0.18;

    const onPointerMove = (e: PointerEvent) => {
      const pos = posRef.current;
      pos.tx = e.clientX;
      pos.ty = e.clientY;

      if (!pos.initialized) {
        pos.cx = e.clientX;
        pos.cy = e.clientY;
        pos.initialized = true;
        if (wrapperRef.current) {
          wrapperRef.current.style.transform = `translate3d(${pos.cx}px, ${pos.cy}px, 0)`;
        }
      }

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const nextVariant = resolveVariant(e.target);
      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
        setVariant(nextVariant);
      }
    };

    const onPointerDown = () => setPressed(true);
    const onPointerUp = () => setPressed(false);

    const onMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const onMouseEnter = () => {
      if (posRef.current.initialized) {
        visibleRef.current = true;
        setVisible(true);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);

    let frameId = 0;
    const tick = () => {
      frameId = window.requestAnimationFrame(tick);
      const pos = posRef.current;
      const el = wrapperRef.current;
      if (!el || !pos.initialized) return;

      pos.cx += (pos.tx - pos.cx) * lerpFactor;
      pos.cy += (pos.ty - pos.cy) * lerpFactor;
      el.style.transform = `translate3d(${pos.cx.toFixed(2)}px, ${pos.cy.toFixed(2)}px, 0)`;
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  if (!enabled) return null;

  const { size, opacity } = VARIANT_STYLES[variant];
  const scale = pressed ? 0.86 : 1;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference will-change-transform"
      style={{ transform: 'translate3d(-100px, -100px, 0)' }}
    >
      <div
        className="rounded-full bg-white"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          opacity: visible ? opacity : 0,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transition:
            'width 220ms cubic-bezier(0.22, 1, 0.36, 1), height 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease, transform 160ms ease',
        }}
      />
    </div>
  );
}
