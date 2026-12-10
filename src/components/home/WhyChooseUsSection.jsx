'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { Award, CalendarCheck, Trophy, Users } from 'lucide-react';
import { fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './WhyChooseUsSection.module.css';

const STAT_ICONS = {
  users: Users,
  calendar: CalendarCheck,
  award: Award,
  trophy: Trophy,
};

function AnimatedCounter({ target, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    const duration = 1200;
    const start = performance.now();
    let raf;

    const frame = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export default function WhyChooseUsSection({ stats = DEFAULT_SITE_CONTENT.stats }) {
  return (
    <section className={`tp-section ${styles.section}`}>
      <div className={`tp-container ${styles.grid}`}>
        {/* Left: Copy + Cleats/Ball Visual */}
        <motion.div
          className={styles.leftCol}
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <span className="tp-eyebrow">Achievements &amp; Milestones</span>
          <h2 className="tp-section-title">Proud Moments On &amp; Off the Pitch</h2>
          <p className={styles.copy}>
            From local youth festival cups to confident individual progression, we celebrate effort, teamwork, and consistent player growth across every age group.
          </p>

          <div className={styles.visualWrap}>
            <Image
              src="/assets/images/why-cleats-ball.jpg"
              alt="Football cleats beside a match ball on illuminated artificial turf"
              fill
              sizes="(max-width: 960px) 100vw, 44vw"
              className={styles.visualImg}
            />
            <div className={styles.visualOverlay} />
          </div>
        </motion.div>

        {/* Right: 2x2 Animated Stats Cards */}
        <div className={styles.statsWrap}>
          <div className={styles.statsGrid}>
            {stats.map((stat, idx) => {
              const Icon = STAT_ICONS[stat.icon] || Users;
              return (
                <motion.div
                  key={stat.id || stat.label}
                  className={`tp-glass tp-glass-hover ${styles.statCard}`}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                >
                  <span className={styles.statIcon}>
                    <Icon size={20} />
                  </span>
                  <div>
                    <div className={styles.statNumber}>
                      <AnimatedCounter target={Number(stat.value || 0)} suffix={stat.suffix || ''} />
                    </div>
                    <div className={styles.statLabel}>{stat.label}</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <p className={styles.demoCaption}>
            * Sample demonstration metrics shown above; configurable with live figures in Admin.
          </p>
        </div>
      </div>
    </section>
  );
}
