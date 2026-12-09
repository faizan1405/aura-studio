import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface CustomCursorProps {
  active: boolean;
}

export function CustomCursor({ active }: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || prefersReduced) return;

    const xTo = gsap.quickTo(el, 'left', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'top', { duration: 0.28, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;
    gsap.to(el, {
      opacity: active ? 1 : 0,
      scale: active ? 1 : 0.6,
      duration: 0.25,
      ease: 'power2.out',
    });
  }, [active]);

  return (
    <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
      View Project
    </div>
  );
}
