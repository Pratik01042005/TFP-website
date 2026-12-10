'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Preloader.module.css';

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = sessionStorage.getItem('turfplay_preloaded');
    if (prefersReduced || seen) {
      setVisible(false);
      return;
    }

    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('turfplay_preloaded', '1');
    }, 1050);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          aria-hidden="true"
        >
          <div className={styles.glow} />
          <motion.div
            className={styles.center}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.brandRow}>
              <motion.span
                className={styles.ballWrap}
                animate={{ rotate: 360 }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
              >
                <svg viewBox="0 0 36 36" width="38" height="38" fill="none">
                  <circle cx="18" cy="18" r="16" stroke="#00E676" strokeWidth="2.2" fill="rgba(0,230,118,0.12)" />
                  <polygon points="18,9 24,14 22,22 14,22 12,14" stroke="#39FF88" strokeWidth="1.6" fill="rgba(0,230,118,0.28)" />
                  <path d="M18 2v7M32 13l-8 1M27 30l-5-8M9 30l5-8M4 13l8 1" stroke="#39FF88" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </motion.span>
              <span className={styles.logoText}>
                TFP <span>Academy</span>
              </span>
            </div>
            <div className={styles.track}>
              <motion.div
                className={styles.bar}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
