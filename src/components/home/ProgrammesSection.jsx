'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Users } from 'lucide-react';
import { staggerContainer, cardEntrance, fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './ProgrammesSection.module.css';

export default function ProgrammesSection({ programmes = DEFAULT_SITE_CONTENT.programmes }) {
  const handleSelectProgramme = (id) => {
    window.dispatchEvent(new CustomEvent('tfp:selectProgramme', { detail: { programmeId: id } }));
    const target = document.getElementById('book-trial');
    if (target) {
      if (window.__turfplayLenis) {
        window.__turfplayLenis.scrollTo(target, { offset: -96 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section id="programmes" className={`tp-section ${styles.section}`}>
      <div className="tp-container">
        <div className={styles.headerRow}>
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <span className="tp-eyebrow">Our Programmes &amp; Age Groups</span>
            <h2 className="tp-section-title">Find the Right Pathway for Your Child</h2>
            <p className={styles.headerSub}>
              Structured weekly coaching tailored by age and stage—with free trial sessions so your child can experience TFP first-hand.
            </p>
          </motion.div>
        </div>

        <motion.div
          className={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {programmes.map((prog) => (
            <motion.article
              key={prog.id || prog.name}
              variants={cardEntrance}
              className={`${styles.card} ${prog.popular ? styles.popularCard : 'tp-glass tp-glass-hover'}`}
            >
              {prog.popular && <span className={styles.popularBadge}>Most Popular Age Group</span>}

              <div className={styles.mediaWrap}>
                <Image
                  src={prog.image || '/assets/images/gallery-pitch-wide.jpg'}
                  alt={prog.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className={styles.mediaImg}
                />
                <div className={styles.mediaOverlay} />
                <span className={styles.agePill}>{prog.ageGroup}</span>
              </div>

              <div className={styles.body}>
                <h3 className={styles.title}>{prog.name}</h3>
                <p className={styles.subtitle}>{prog.subtitle}</p>

                <div className={styles.metaRow}>
                  <span><Clock size={14} /> {prog.scheduleSummary}</span>
                  <span><Users size={14} /> {prog.coachRatio}</span>
                </div>

                <ul className={styles.offerList}>
                  {(prog.features || []).map((feat) => (
                    <li key={feat}>
                      <Check size={15} className={styles.checkIcon} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectProgramme(prog.id)}
                  className={prog.popular ? `tp-btn-primary ${styles.ctaBtn}` : `tp-btn-secondary ${styles.ctaBtn}`}
                >
                  <span>Book Trial for This Group</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
