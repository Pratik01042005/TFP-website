'use client';

import { motion } from 'framer-motion';
import { Sun, Shirt, ParkingSquare, Video, Trophy } from 'lucide-react';
import { staggerContainer, cardEntrance, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './FeatureHighlights.module.css';

const ICON_MAP = {
  goal: Trophy,
  sun: Sun,
  shirt: Shirt,
  parking: ParkingSquare,
  cctv: Video,
};

export default function FeatureHighlights({ features = DEFAULT_SITE_CONTENT.features }) {
  return (
    <section className={styles.section} aria-label="Key Highlights">
      <div className="tp-container">
        <motion.div
          className={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {features.map((item) => {
            const Icon = ICON_MAP[item.icon] || Trophy;
            return (
              <motion.article
                key={item.id || item.title}
                variants={cardEntrance}
                className={`tp-glass tp-glass-hover ${styles.card}`}
              >
                <div className={styles.iconBox}>
                  <Icon size={24} strokeWidth={1.75} />
                </div>
                <h2 className={styles.title}>{item.title}</h2>
                <p className={styles.desc}>{item.description}</p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
