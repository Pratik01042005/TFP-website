'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ShieldCheck, Users, Award, Sparkles } from 'lucide-react';
import { useMagnetic } from '@/hooks/useMagnetic';
import { EASE_PREMIUM } from '@/animations/motionVariants';
import styles from './HeroSection.module.css';

gsap.registerPlugin(ScrollTrigger);

const TRUST_BADGES = [
  { icon: Award, label: 'Player-First Philosophy' },
  { icon: ShieldCheck, label: 'Licensed & Vetted Coaches' },
  { icon: Users, label: 'All-Ability Pathways (Ages 6–19)' },
];

export default function HeroSection() {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const bloomRef = useRef(null);
  const primaryMag = useMagnetic(0.22);
  const secondaryMag = useMagnetic(0.18);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 12,
          scale: 1.07,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (bloomRef.current) {
        gsap.to(bloomRef.current, {
          opacity: 0.8,
          scale: 1.06,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollTo = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      if (window.__turfplayLenis) {
        window.__turfplayLenis.scrollTo(el, { offset: -84 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section id="home" ref={sectionRef} className={styles.hero}>
      {/* Autoplay Hero Background Video */}
      <div className={styles.bgLayer} aria-hidden="true">
        <div ref={bgRef} className={styles.bgImageWrap}>
          <iframe
            src="https://www.youtube.com/embed/L3374C3OyrY?autoplay=1&mute=1&loop=1&playlist=L3374C3OyrY&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1"
            title="TFP Football Academy Hero Background Video"
            allow="autoplay; encrypted-media; picture-in-picture"
            tabIndex={-1}
            className={styles.bgVideoIframe}
          />
        </div>
        <div className={styles.darkOverlay} />
        <div ref={bloomRef} className={styles.floodlightBloom} />
        <div className={styles.leftStreak} />
      </div>

      {/* Foreground Content */}
      <div className={`tp-container ${styles.content}`}>
        <div className={styles.leftCol}>
          <motion.div
            className={styles.badge}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: EASE_PREMIUM }}
          >
            <Sparkles size={14} className={styles.badgeIcon} />
            <span>TFP Football Academy &bull; Ages 6–19</span>
          </motion.div>

          <h1 className={styles.heading}>
            <span className={styles.maskLine}>
              <motion.span
                className={styles.maskInner}
                initial={{ y: '115%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.28, ease: EASE_PREMIUM }}
              >
                DEVELOPING
              </motion.span>
            </span>
            <span className={styles.maskLine}>
              <motion.span
                className={`${styles.maskInner} ${styles.turfHighlight}`}
                initial={{ y: '115%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.78, delay: 0.4, ease: EASE_PREMIUM }}
              >
                FUTURE PLAYERS
              </motion.span>
            </span>
          </h1>

          <motion.p
            className={styles.subtext}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.54, ease: EASE_PREMIUM }}
          >
            A player-first football academy focused on technical mastery, game intelligence, and confidence—helping every child find their pathway and enjoy the game.
          </motion.p>

          <motion.div
            className={styles.ctaRow}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.65, ease: EASE_PREMIUM }}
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
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: 0.1, delayChildren: 0.78 },
              },
            }}
          >
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <motion.div
                key={label}
                className={styles.trustItem}
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_PREMIUM } },
                }}
              >
                <span className={styles.trustIcon}>
                  <Icon size={14} />
                </span>
                <span>{label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
