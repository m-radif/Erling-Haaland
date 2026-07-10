"use client";

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Disable on mobile/touch devices
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const isMobile = window.innerWidth < 768;
    const cursor = cursorRef.current;
    
    if (isTouch || isMobile || !cursor) {
      if (cursor) cursor.style.display = 'none';
      return;
    }

    // Hide standard cursor
    document.body.style.cursor = 'none';

    // Move cursor with mouse
    const onMouseMove = (e: MouseEvent) => {
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: "power2.out",
      });
    };

    // Hover scale effects using event delegation
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.closest('a, button, [role="button"], input, select, textarea')) {
        gsap.to(cursor, {
          scale: 1.6,
          backgroundColor: 'rgba(108, 171, 221, 0.1)',
          borderColor: '#6CABDD',
          duration: 0.2,
        });
      } else {
        gsap.to(cursor, {
          scale: 1,
          backgroundColor: 'transparent',
          borderColor: '#6CABDD',
          duration: 0.2,
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseover', onMouseOver);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
      document.body.style.cursor = 'auto';
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 w-8 h-8 rounded-full border border-brand-sky pointer-events-none -translate-x-1/2 -translate-y-1/2 z-[10000] mix-blend-difference hidden md:block"
    />
  );
}
