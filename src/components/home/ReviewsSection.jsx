'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './ReviewsSection.module.css';

export default function ReviewsSection({ reviews = DEFAULT_SITE_CONTENT.reviews }) {
  const [startIdx, setStartIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const visibleCount = showAll ? reviews.length : 3;
  const maxStart = Math.max(0, reviews.length - 3);

  const prev = () => setStartIdx((i) => (i <= 0 ? maxStart : i - 1));
  const next = () => setStartIdx((i) => (i >= maxStart ? 0 : i + 1));

  const displayed = showAll ? reviews : reviews.slice(startIdx, startIdx + visibleCount);

  return (
    <section id="reviews" className={`tp-section ${styles.section}`}>
      <div className="tp-container">
        <div className={styles.headerRow}>
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <span className="tp-eyebrow">Parent &amp; Player Feedback</span>
            <h2 className="tp-section-title">Trusted by Football Families</h2>
          </motion.div>

          <div className={styles.rightControls}>
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className={styles.viewAllBtn}
            >
              <span>{showAll ? 'Show Carousel' : 'View All Reviews'}</span>
              <ArrowRight size={15} />
            </button>
            {!showAll && (
              <div className={styles.arrows}>
                <button type="button" onClick={prev} aria-label="Previous reviews" className={styles.circleBtn}>
                  <ArrowLeft size={16} />
                </button>
                <button type="button" onClick={next} aria-label="Next reviews" className={`${styles.circleBtn} ${styles.circleActive}`}>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={styles.grid}>
          {displayed.map((rev, idx) => (
            <motion.article
              key={rev.id || rev.name}
              className={`tp-glass tp-glass-hover ${styles.card}`}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
            >
              <div className={styles.top}>
                <div className={styles.avatar} aria-hidden="true">
                  {rev.initials || rev.name?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className={styles.name}>{rev.name}</h3>
                  <div className={styles.stars} aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} size={13} fill="#ffd54f" color="#ffd54f" />
                    ))}
                  </div>
                </div>
                {rev.isDemo && <span className={styles.demoTag}>Sample</span>}
              </div>

              <p className={styles.quote}>&ldquo;{rev.text}&rdquo;</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
