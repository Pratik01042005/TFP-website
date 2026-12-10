'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Award, ShieldCheck, Quote } from 'lucide-react';
import { fadeUpVariant, staggerContainer, cardEntrance, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './CoachesSection.module.css';

export default function CoachesSection({
  owner = DEFAULT_SITE_CONTENT.owner,
  coaches = DEFAULT_SITE_CONTENT.coaches,
}) {
  return (
    <section id="coaches" className={`tp-section ${styles.section}`}>
      <div className="tp-container">
        <motion.div
          className={styles.header}
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <span className="tp-eyebrow">Leadership &amp; Coaching Staff</span>
          <h2 className="tp-section-title">Meet the Owner &amp; Coaching Team</h2>
          <p className={styles.sub}>
            Qualified, approachable coaches dedicated to helping every player build skill, confidence, and love for football.
          </p>
        </motion.div>

        {/* Owner / Head Coach Spotlight */}
        {owner && (
          <motion.article
            className={`tp-glass ${styles.ownerCard}`}
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <div className={styles.ownerPhotoWrap}>
              <Image
                src={owner.photo || '/assets/images/why-cleats-ball.jpg'}
                alt={owner.name}
                fill
                sizes="(max-width: 900px) 100vw, 340px"
                className={styles.photo}
              />
              <span className={styles.ownerBadge}>Academy Owner &amp; Head</span>
            </div>

            <div className={styles.ownerBody}>
              <div className={styles.ownerMeta}>
                <h3>{owner.name}</h3>
                <p className={styles.ownerRole}>{owner.title}</p>
                {owner.experience && (
                  <span className={styles.expChip}>
                    <Award size={14} /> {owner.experience}
                  </span>
                )}
              </div>

              {owner.quote && (
                <blockquote className={styles.quote}>
                  <Quote size={18} className={styles.quoteIcon} />
                  <span>&ldquo;{owner.quote}&rdquo;</span>
                </blockquote>
              )}

              <p className={styles.ownerBio}>{owner.bio}</p>

              <div className={styles.credList}>
                {(owner.credentials || []).map((cred) => (
                  <span key={cred} className={styles.credPill}>
                    <ShieldCheck size={13} /> {cred}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        )}

        {/* Coaching Staff Grid */}
        <motion.div
          className={styles.coachGrid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          {coaches.map((coach) => (
            <motion.article
              key={coach.id || coach.name}
              variants={cardEntrance}
              className={`tp-glass tp-glass-hover ${styles.coachCard}`}
            >
              <div className={styles.coachPhotoWrap}>
                <Image
                  src={coach.photo || '/assets/images/about-ball-net.jpg'}
                  alt={coach.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={styles.photo}
                />
                <div className={styles.coachOverlay} />
                {coach.license && <span className={styles.licenseBadge}>{coach.license}</span>}
              </div>
              <div className={styles.coachBody}>
                <h3>{coach.name}</h3>
                <p className={styles.coachRole}>{coach.role}</p>
                {coach.specialty && (
                  <p className={styles.coachSpec}>Focus: {coach.specialty}</p>
                )}
                <p className={styles.coachBio}>{coach.bio}</p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
