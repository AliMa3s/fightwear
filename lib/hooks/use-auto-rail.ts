'use client';

import { useEffect, type RefObject } from 'react';

const HOLD_EVENT = 'rail-hold';

/**
 * Lets a horizontal scroll list glide slowly to the left, endlessly.
 * The list renders its items several times in a row (the copies make the loop seamless);
 * `copyLength` is the number of items in one copy.
 * It stays a normal scroll list: swiping, scrolling and Tab still work. It pauses while the
 * mouse is over it, while something inside has keyboard focus, for a moment after the visitor
 * scrolls it, and while it is off screen. Off entirely when the device asks for reduced motion.
 */
// 30 px/s: an even 1 px step every other frame on a 60 Hz screen (scroll positions are whole pixels).
export function useAutoRail(ref: RefObject<HTMLElement | null>, copyLength: number, enabled = true, speed = 30) {
  useEffect(() => {
    const rail = ref.current;
    if (!rail || !enabled || copyLength === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let last = 0;
    let visible = false;
    let hovering = false;
    let focused = false;
    let holdUntil = 0;
    let position = rail.scrollLeft;

    // Distance between an item and the same item in the next copy.
    const loopWidth = () => {
      const first = rail.children[0] as HTMLElement | undefined;
      const twin = rail.children[copyLength] as HTMLElement | undefined;
      return first && twin ? twin.offsetLeft - first.offsetLeft : 0;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = last ? Math.min(now - last, 50) : 0;
      last = now;
      if (!visible || hovering || focused || now < holdUntil) {
        position = rail.scrollLeft;
        return;
      }
      const loop = loopWidth();
      position += (speed * elapsed) / 1000;
      if (loop > 0 && position >= loop) position -= loop;
      rail.scrollLeft = position;
    };
    frame = requestAnimationFrame(tick);

    // The visitor takes over (scroll, swipe, arrow buttons): wait a moment before gliding on.
    const hold = () => {
      holdUntil = performance.now() + 2500;
    };
    // Scrolling by hand past the first copy jumps back to the same spot in it (looks identical).
    const onScroll = () => {
      const loop = loopWidth();
      if (loop > 0 && rail.scrollLeft >= loop + 1) {
        rail.scrollLeft -= loop;
        position = rail.scrollLeft;
      }
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') hovering = true;
    };
    const onLeave = () => {
      hovering = false;
    };
    const onFocusIn = () => {
      focused = rail.matches(':has(:focus-visible)');
    };
    const onFocusOut = () => {
      focused = false;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    observer.observe(rail);

    const listeners: Array<[string, EventListener, AddEventListenerOptions?]> = [
      ['pointerenter', onEnter as EventListener],
      ['pointerleave', onLeave],
      ['focusin', onFocusIn],
      ['focusout', onFocusOut],
      ['wheel', hold, { passive: true }],
      ['touchstart', hold, { passive: true }],
      ['pointerdown', hold],
      [HOLD_EVENT, hold],
      ['scroll', onScroll, { passive: true }],
    ];
    for (const [type, listener, options] of listeners) rail.addEventListener(type, listener, options);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const [type, listener] of listeners) rail.removeEventListener(type, listener);
    };
  }, [ref, copyLength, enabled, speed]);
}

/** Pauses the rail for a moment, e.g. when the arrow buttons scroll it. */
export function holdRail(rail: HTMLElement | null) {
  rail?.dispatchEvent(new Event(HOLD_EVENT));
}
