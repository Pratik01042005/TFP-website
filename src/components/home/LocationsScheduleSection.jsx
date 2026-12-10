'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import { fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './LocationsScheduleSection.module.css';

export default function LocationsScheduleSection({ locations = DEFAULT_SITE_CONTENT.locations }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = locations[activeIdx] || locations[0];

  if (!current) return null;

  const directionsHref =
    current.directionsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(current.address || current.name)}`;

  return (
    <section id="locations" className={`tp-section ${styles.section}`}>
      <div className="tp-container">
        <div className={styles.headerRow}>
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <span className="tp-eyebrow">Training Locations &amp; Schedules</span>
            <h2 className="tp-section-title">Where &amp; When We Train</h2>
          </motion.div>

          {locations.length > 1 && (
            <div className={styles.locTabs} role="tablist" aria-label="Training Grounds">
              {locations.map((loc, idx) => (
                <button
                  key={loc.id || loc.name}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIdx}
                  onClick={() => setActiveIdx(idx)}
                  className={`${styles.locTab} ${idx === activeIdx ? styles.locTabActive : ''}`}
                >
                  <MapPin size={14} />
                  <span>{loc.name.split('(')[0].trim()}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.grid}>
          {/* Left: Weekly Timetable */}
          <div className={`tp-glass ${styles.scheduleCard}`}>
            <div className={styles.cardTop}>
              <h3>{current.name}</h3>
              <p className={styles.surface}>
                <ShieldCheck size={15} /> {current.surface}
              </p>
              <p className={styles.addr}>
                <MapPin size={15} /> {current.address}
              </p>
            </div>

            <div className={styles.timetable}>
              <div className={styles.tableHead}>
                <span>Day(s)</span>
                <span>Age Group / Squad</span>
                <span>Time</span>
              </div>
              {(current.schedules || []).map((row, i) => (
                <div key={i} className={styles.tableRow}>
                  <span className={styles.dayCell}>
                    <Calendar size={14} /> {row.day}
                  </span>
                  <span className={styles.groupCell}>{row.group}</span>
                  <span className={styles.timeCell}>
                    <Clock size={14} /> {row.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Map & Directions */}
          <div className={`tp-glass ${styles.mapCard}`}>
            <div className={styles.mapBox}>
              {current.mapEmbedUrl ? (
                <iframe
                  title={current.name}
                  src={current.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className={styles.mapFrame}
                />
              ) : (
                <div className={styles.mapFallback}>
                  <div className={styles.mapGridLines} />
                  <div className={styles.mapPinPulse}>
                    <MapPin size={22} />
                  </div>
                  <span className={styles.mapHint}>Add Google Maps Embed URL in Admin Portal</span>
                </div>
              )}
            </div>

            <div className={styles.mapFooter}>
              <a href={directionsHref} target="_blank" rel="noreferrer" className="tp-btn-primary">
                <span>Get Directions</span>
                <ArrowRight size={16} />
              </a>
              <a href="#book-trial" className="tp-btn-secondary">
                Book Trial at This Venue
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
