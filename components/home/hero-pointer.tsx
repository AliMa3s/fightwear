'use client';

import { useEffect, useRef } from 'react';

/**
 * Mouse depth effect for the hero (desktop only): sets --px / --py (-1…1) on the
 * surrounding section; CSS (.depth-back / .depth-front) shifts the layers a little.
 * Does nothing on touch screens or when the device asks for reduced motion.
 */
export function HeroPointer() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest('section');
    if (!section) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        section.style.setProperty('--px', x.toFixed(3));
        section.style.setProperty('--py', y.toFixed(3));
      });
    };
    const onMove = (event: PointerEvent) => {
      const box = section.getBoundingClientRect();
      set(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
    };
    const onLeave = () => set(0, 0);

    section.addEventListener('pointermove', onMove);
    section.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <span ref={ref} hidden />;
}
