'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Users, Award, Sparkles } from 'lucide-react';
import { useMagnetic } from '@/hooks/useMagnetic';
import { EASE_PREMIUM } from '@/animations/motionVariants';
import styles from './HeroSection.module.css';

const TRUST_BADGES = [
  { icon: Award, label: 'Player-First' },
  { icon: ShieldCheck, label: 'Vetted Coaches' },
  { icon: Users, label: 'Ages 6–19' },
];

export default function HeroSection() {
  const primaryMag = useMagnetic(0.2);
  const secondaryMag = useMagnetic(0.16);

  const scrollTo = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className={styles.hero}>
      {/* Autoplay Hero Background Video */}
      <div className={styles.bgLayer} aria-hidden="true">
        <div className={styles.bgImageWrap}>
          <iframe
            src="https://www.youtube.com/embed/L3374C3OyrY?autoplay=1&mute=1&loop=1&playlist=L3374C3OyrY&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1"
            title="TFP Football Academy Hero Background Video"
            allow="autoplay; encrypted-media; picture-in-picture"
            tabIndex={-1}
            className={styles.bgVideoIframe}
          />
        </div>
        <div className={styles.darkOverlay} />
        <div className={styles.floodlightBloom} />
      </div>

      {/* Foreground Content */}
      <div className={`tp-container ${styles.content}`}>
        <div className={styles.leftCol}>
          <motion.div
            className={styles.badge}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_PREMIUM }}
          >
            <Sparkles size={14} className={styles.badgeIcon} />
            <span>TFP Football Academy &bull; Ages 6–19</span>
          </motion.div>

          <h1 className={styles.heading}>
            <span className={styles.maskLine}>
              <motion.span
                className={styles.maskInner}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.04, ease: EASE_PREMIUM }}
              >
                DEVELOPING
              </motion.span>
            </span>
            <span className={styles.maskLine}>
              <motion.span
                className={`${styles.maskInner} ${styles.turfHighlight}`}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.48, delay: 0.1, ease: EASE_PREMIUM }}
              >
                FUTURE PLAYERS
              </motion.span>
            </span>
          </h1>

          <motion.p
            className={styles.subtext}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: EASE_PREMIUM }}
          >
            Structured technical coaching and match-day confidence for players aged 6–19.
          </motion.p>

          <motion.div
            className={styles.ctaRow}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: EASE_PREMIUM }}
          >
            <Link
              href="/#book-trial"
              onClick={(e) => scrollTo(e, 'book-trial')}
              ref={primaryMag.ref}
              style={primaryMag.style}
              onMouseMove={primaryMag.onMouseMove}
              onMouseLeave={primaryMag.onMouseLeave}
              className="tp-btn-primary"
            >
              <span>Book a Free Trial</span>
              <ArrowRight size={17} />
            </Link>

            <a
              href="#programmes"
              onClick={(e) => scrollTo(e, 'programmes')}
              ref={secondaryMag.ref}
              style={secondaryMag.style}
              onMouseMove={secondaryMag.onMouseMove}
              onMouseLeave={secondaryMag.onMouseLeave}
              className="tp-btn-secondary"
            >
              Explore Programmes
            </a>
          </motion.div>

          <motion.div
            className={styles.trustRow}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.22, ease: EASE_PREMIUM }}
          >
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <div key={label} className={styles.trustItem}>
                <span className={styles.trustIcon}>
                  <Icon size={14} />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
