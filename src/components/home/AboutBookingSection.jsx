'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  MessageCircle,
  Trophy,
} from 'lucide-react';
import { fadeUpVariant, imageReveal, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import { apiClient } from '@/services/apiClient';
import styles from './AboutBookingSection.module.css';

function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function AboutBookingSection({
  about = DEFAULT_SITE_CONTENT.about,
  programmes = DEFAULT_SITE_CONTENT.programmes,
  locations = DEFAULT_SITE_CONTENT.locations,
  contact = DEFAULT_SITE_CONTENT.contact,
}) {
  const [parentName, setParentName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerAge, setPlayerAge] = useState('10');
  const [programmeId, setProgrammeId] = useState(programmes[1]?.id || programmes[0]?.id || 'development');
  const [locationName, setLocationName] = useState(locations[0]?.name || 'TFP Main Floodlit Arena');
  const [preferredDate, setPreferredDate] = useState(getTodayISO());
  const [preferredSession, setPreferredSession] = useState('Weekday Evening (5:00 PM – 7:00 PM)');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedTrial, setConfirmedTrial] = useState(null);

  // Listen for "Book Trial" clicks from Programme cards
  useEffect(() => {
    const onSelectProg = (e) => {
      if (e.detail?.programmeId) {
        setProgrammeId(e.detail.programmeId);
        setConfirmedTrial(null);
      }
    };
    window.addEventListener('tfp:selectProgramme', onSelectProg);
    return () => window.removeEventListener('tfp:selectProgramme', onSelectProg);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiClient.submitTrialBooking({
        parentName,
        mobile,
        email,
        playerName,
        playerAge: Number(playerAge),
        programmeId,
        locationName,
        preferredDate,
        preferredSession,
        notes,
      });
      setConfirmedTrial(res.trial);
    } catch (err) {
      setError(err.message || 'Could not submit trial request. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = confirmedTrial
    ? `https://wa.me/${(contact?.whatsapp || '910000000000').replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hi TFP Academy! Trial Request ${confirmedTrial.trialId} booked for ${confirmedTrial.playerName} (Age ${confirmedTrial.playerAge}) — ${confirmedTrial.programmeName} on ${confirmedTrial.preferredDate}.`
      )}`
    : '';

  return (
    <section id="about" className={`tp-section ${styles.section}`}>
      <div className={`tp-container ${styles.grid}`}>
        {/* Left: About TFP Story, Philosophy & Player Development */}
        <motion.div
          className={styles.storyCol}
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <span className="tp-eyebrow">{about.eyebrow || 'About TFP'}</span>
          <h2 className={styles.heading}>{about.heading}</h2>

          <div className={styles.storyLayout}>
            <motion.div
              className={styles.imageCard}
              variants={imageReveal}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              <Image
                src={about.image || '/assets/images/gallery-pitch-wide.jpg'}
                alt="TFP Football Academy player development session"
                fill
                sizes="(max-width: 960px) 100vw, 34vw"
                className={styles.image}
              />
              <div className={styles.imageOverlay} />
            </motion.div>

            <div className={styles.textBlock}>
              <p className={styles.copy}>{about.story}</p>
              <p className={styles.philosophy}>{about.philosophy}</p>
            </div>
          </div>

          <div className={styles.pillarGrid}>
            {(about.pillars || []).map((pillar) => (
              <div key={pillar.title} className={`tp-glass ${styles.pillarCard}`}>
                <div className={styles.pillarTop}>
                  <CheckCircle2 size={17} className={styles.checkIcon} />
                  <h3>{pillar.title}</h3>
                </div>
                <p>{pillar.description}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right: Simple Parent Trial Booking Form */}
        <motion.div
          id="book-trial"
          className={`tp-glass ${styles.widgetCard}`}
          variants={fadeUpVariant}
          custom={0.12}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <div className={styles.widgetGlow} aria-hidden="true" />
          <div className={styles.widgetHeader}>
            <div className={styles.widgetIcon}>
              <ClipboardCheck size={20} />
            </div>
            <div>
              <h3 className={styles.widgetTitle}>Book a Free Trial Session</h3>
              <p className={styles.widgetSub}>
                Simple 30-second booking for parents — come try a session with our coaches.
              </p>
            </div>
          </div>

          {confirmedTrial ? (
            <div className={styles.confirmBox}>
              <div className={styles.confirmBadge}>
                <CheckCircle2 size={24} />
              </div>
              <h4>Trial Request Confirmed!</h4>
              <p className={styles.confirmSub}>
                Reference: <strong>{confirmedTrial.trialId}</strong>
              </p>
              <div className={styles.confirmDetails}>
                <div><span>Player</span><strong>{confirmedTrial.playerName} (Age {confirmedTrial.playerAge})</strong></div>
                <div><span>Programme</span><strong>{confirmedTrial.programmeName}</strong></div>
                <div><span>Location</span><strong>{confirmedTrial.locationName}</strong></div>
                <div><span>Preferred Date</span><strong>{confirmedTrial.preferredDate}</strong></div>
              </div>
              <div className={styles.confirmActions}>
                <a href={waHref} target="_blank" rel="noreferrer" className="tp-btn-primary" style={{ width: '100%' }}>
                  <MessageCircle size={16} />
                  <span>Send on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmedTrial(null)}
                  className="tp-btn-secondary"
                  style={{ width: '100%' }}
                >
                  Book Another Child / Trial
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.twoCol}>
                <label className={styles.field}>
                  <span className={styles.fieldIcon}><User size={16} /></span>
                  <span className={styles.fieldBody}>
                    <span className={styles.fieldLabel}>Parent Name *</span>
                    <input
                      type="text"
                      required
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Your full name"
                      className={styles.input}
                    />
                  </span>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldIcon}><Phone size={16} /></span>
                  <span className={styles.fieldBody}>
                    <span className={styles.fieldLabel}>Mobile / WhatsApp *</span>
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="Phone number"
                      className={styles.input}
                    />
                  </span>
                </label>
              </div>

              <label className={styles.field}>
                <span className={styles.fieldIcon}><Mail size={16} /></span>
                <span className={styles.fieldBody}>
                  <span className={styles.fieldLabel}>Parent Email *</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className={styles.input}
                  />
                </span>
              </label>

              <div className={styles.twoCol}>
                <label className={styles.field}>
                  <span className={styles.fieldIcon}><Trophy size={16} /></span>
                  <span className={styles.fieldBody}>
                    <span className={styles.fieldLabel}>Child&apos;s Name *</span>
                    <input
                      type="text"
                      required
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Player name"
                      className={styles.input}
                    />
                  </span>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldIcon}><User size={16} /></span>
                  <span className={styles.fieldBody}>
                    <span className={styles.fieldLabel}>Child&apos;s Age *</span>
                    <input
                      type="number"
                      min={4}
                      max={22}
                      required
                      value={playerAge}
                      onChange={(e) => setPlayerAge(e.target.value)}
                      className={styles.input}
                    />
                  </span>
                </label>
              </div>

              <label className={styles.field}>
                <span className={styles.fieldIcon}><Trophy size={16} /></span>
                <span className={styles.fieldBody}>
                  <span className={styles.fieldLabel}>Select Programme</span>
                  <select
                    value={programmeId}
                    onChange={(e) => setProgrammeId(e.target.value)}
                    className={styles.select}
                  >
                    {programmes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.ageGroup}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className={styles.field}>
                <span className={styles.fieldIcon}><MapPin size={16} /></span>
                <span className={styles.fieldBody}>
                  <span className={styles.fieldLabel}>Training Location</span>
                  <select
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className={styles.select}
                  >
                    {locations.map((loc) => (
                      <option key={loc.id || loc.name} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <div className={styles.twoCol}>
                <label className={styles.field}>
                  <span className={styles.fieldIcon}><Calendar size={16} /></span>
                  <span className={styles.fieldBody}>
                    <span className={styles.fieldLabel}>Preferred Date *</span>
                    <input
                      type="date"
                      min={getTodayISO()}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className={styles.input}
                      required
                    />
                  </span>
                </label>

                <label className={styles.field}>
                  <span className={styles.fieldIcon}><Clock size={16} /></span>
                  <span className={styles.fieldBody}>
                    <span className={styles.fieldLabel}>Session Preference</span>
                    <select
                      value={preferredSession}
                      onChange={(e) => setPreferredSession(e.target.value)}
                      className={styles.select}
                    >
                      <option value="Weekday Evening (5:00 PM – 7:00 PM)">Weekday Evening</option>
                      <option value="Weekend Morning (8:30 AM – 11:00 AM)">Weekend Morning</option>
                      <option value="Flexible / Coach Recommended">Flexible</option>
                    </select>
                  </span>
                </label>
              </div>

              <label className={styles.field}>
                <span className={styles.fieldBody}>
                  <span className={styles.fieldLabel}>Experience / Position (Optional)</span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Beginner, Outfield, Goalkeeper..."
                    className={styles.input}
                  />
                </span>
              </label>

              {error && <p className={styles.errorText}>{error}</p>}

              <button type="submit" disabled={submitting} className={`tp-btn-primary ${styles.submitBtn}`}>
                {submitting ? (
                  <>
                    <Loader2 size={17} className={styles.spin} />
                    <span>Booking Trial...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Free Trial</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
