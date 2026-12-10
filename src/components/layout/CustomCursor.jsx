'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './CustomCursor.module.css';

export default function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [active, setActive] = useState(false);
  const [mode, setMode] = useState('default'); // 'default' | 'interactive' | 'view'
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
    if (!finePointer) return;

    setActive(true);
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = null;

    const tick = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.22;
      ringY += dy * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handleMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setHidden(false);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleOver = (e) => {
      const viewTarget = e.target?.closest?.('[data-cursor="view"]');
      if (viewTarget) {
        setMode('view');
        return;
      }
      const interactive = e.target?.closest?.('a, button, [role="button"], input, select, textarea');
      setMode(interactive ? 'interactive' : 'default');
    };

    const handleLeave = () => setHidden(true);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mouseover', handleOver, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!active) return null;

  return (
    <>
      <div
        ref={ringRef}
        className={`${styles.ring} ${mode === 'interactive' ? styles.expanded : ''} ${mode === 'view' ? styles.viewMode : ''} ${hidden ? styles.hidden : ''}`}
        aria-hidden="true"
      >
        {mode === 'view' && <span className={styles.viewLabel}>VIEW</span>}
      </div>
      <div
        ref={dotRef}
        className={`${styles.dot} ${mode === 'view' ? styles.dotHidden : ''} ${hidden ? styles.hidden : ''}`}
        aria-hidden="true"
      />
    </>
  );
}
