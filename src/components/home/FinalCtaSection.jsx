'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { useMagnetic } from '@/hooks/useMagnetic';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './FinalCtaSection.module.css';

export default function FinalCtaSection({ contact = DEFAULT_SITE_CONTENT.contact }) {
  const btnMag = useMagnetic(0.22);
  const whatsappHref = `https://wa.me/${(contact?.whatsapp || '910000000000').replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hi TFP Football Academy, I would like to book a free trial for my child.'
  )}`;

  const scrollToTrial = (e) => {
    const el = document.getElementById('book-trial');
    if (el) {
      e.preventDefault();
      if (window.__turfplayLenis) {
        window.__turfplayLenis.scrollTo(el, { offset: -96 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section className={styles.section}>
      <div className="tp-container">
        <motion.div
          className={`tp-glass ${styles.banner}`}
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <div className={styles.ambientGlow} aria-hidden="true" />

          <div className={styles.canvasCol} style={{ overflow: 'hidden', borderRadius: '18px' }}>
            <Image
              src="/assets/images/cta-ball-turf.jpg"
              alt="Match football resting on illuminated TFP Academy turf"
              fill
              sizes="(max-width: 960px) 100vw, 45vw"
              style={{ objectFit: 'cover' }}
            />
            <div className={styles.groundGlow} aria-hidden="true" />
          </div>

          <div className={styles.copyCol}>
            <span className="tp-eyebrow">JOIN TFP FOOTBALL ACADEMY</span>
            <h2 className={styles.title}>
              Ready for Your Child&apos;s <span className="tp-gradient-text">First Session?</span>
            </h2>
            <p className={styles.desc}>
              Book a free academy trial session or message our coaching team on WhatsApp to find the ideal age-group squad.
            </p>
            <div className={styles.ctaRow}>
              <Link
                href="/#book-trial"
                onClick={scrollToTrial}
                ref={btnMag.ref}
                style={btnMag.style}
                onMouseMove={btnMag.onMouseMove}
                onMouseLeave={btnMag.onMouseLeave}
                className="tp-btn-primary"
              >
                <span>Book a Free Trial</span>
                <ArrowRight size={17} />
              </Link>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="tp-btn-secondary">
                <MessageCircle size={16} />
                <span>WhatsApp Coaches</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
