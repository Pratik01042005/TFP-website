'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  Instagram,
  MessageCircle,
  Youtube,
  Facebook,
  X,
  CheckCircle2,
} from 'lucide-react';
import { apiClient } from '@/services/apiClient';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './Footer.module.css';

const POLICIES = {
  privacy: {
    title: 'Parent & Player Privacy Policy',
    body: 'TFP Football Academy collects parent and player contact information solely to arrange trial sessions, communicate training schedules, and support player safeguarding. Data is never sold or shared with third-party advertisers.',
  },
  terms: {
    title: 'Academy Code of Conduct & Safeguarding',
    body: 'We expect players, parents, and coaches to uphold respect, positive encouragement, and sportsmanship at every training session and fixture. Players should wear shin pads and turf boots (TF) or flat trainers.',
  },
  cancellation: {
    title: 'Trial & Session Rescheduling',
    body: 'Parents can reschedule or cancel a booked trial session anytime by messaging our coaching desk via WhatsApp or email with their trial reference ID.',
  },
};

export default function Footer({ contact = DEFAULT_SITE_CONTENT.contact }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [activePolicy, setActivePolicy] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus({ type: '', text: '' });
    try {
      await apiClient.subscribeNewsletter(email.trim());
      setStatus({ type: 'success', text: 'Subscribed to TFP Academy updates!' });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not subscribe right now.' });
    } finally {
      setLoading(false);
    }
  };

  const whatsappUrl = `https://wa.me/${(contact?.whatsapp || '910000000000').replace(/\D/g, '')}`;

  return (
    <footer className={styles.footer}>
      <div className={`tp-container ${styles.grid}`}>
        {/* Column 1: Brand */}
        <div className={styles.brandCol}>
          <Link href="/" className={styles.logo}>
            <span className={styles.logoIcon} aria-hidden="true">
              <svg viewBox="0 0 32 32" width="26" height="26" fill="none">
                <circle cx="16" cy="16" r="14" stroke="#00E676" strokeWidth="2" fill="rgba(0, 230, 118, 0.14)" />
                <polygon points="16,8 21,12 19,19 13,19 11,12" fill="#00E676" />
              </svg>
            </span>
            <span>
              TFP <span className={styles.accent}>Academy</span>
            </span>
          </Link>
          <p className={styles.brandDesc}>
            Developing confident, skilful young footballers through structured coaching &amp; positive mentorship.
          </p>
          <div className={styles.socials}>
            <a href={contact?.instagram || 'https://instagram.com'} target="_blank" rel="noreferrer" aria-label="Instagram" className={styles.socialBtn}>
              <Instagram size={16} />
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="WhatsApp" className={styles.socialBtn}>
              <MessageCircle size={16} />
            </a>
            <a href={contact?.youtube || 'https://youtube.com'} target="_blank" rel="noreferrer" aria-label="YouTube" className={styles.socialBtn}>
              <Youtube size={16} />
            </a>
            <a href={contact?.facebook || 'https://facebook.com'} target="_blank" rel="noreferrer" aria-label="Facebook" className={styles.socialBtn}>
              <Facebook size={16} />
            </a>
          </div>
        </div>

        {/* Column 2: Academy Links */}
        <div>
          <h3 className={styles.colTitle}>Explore TFP</h3>
          <ul className={styles.linkList}>
            <li><Link href="/#about">About TFP</Link></li>
            <li><Link href="/#programmes">Programmes &amp; Ages</Link></li>
            <li><Link href="/#coaches">Owner &amp; Coaches</Link></li>
            <li><Link href="/#gallery">Photos &amp; Videos</Link></li>
            <li><Link href="/#locations">Locations &amp; Times</Link></li>
          </ul>
        </div>

        {/* Column 3: Parents & Admin */}
        <div>
          <h3 className={styles.colTitle}>For Parents</h3>
          <ul className={styles.linkList}>
            <li><Link href="/#book-trial">Book a Free Trial</Link></li>
            <li><Link href="/#faq">Parent FAQs</Link></li>
            <li>
              <button type="button" onClick={() => setActivePolicy('terms')} className={styles.policyTrigger}>
                Safeguarding &amp; Code
              </button>
            </li>
            <li>
              <button type="button" onClick={() => setActivePolicy('privacy')} className={styles.policyTrigger}>
                Privacy Policy
              </button>
            </li>
            <li><Link href="/admin">Owner / Coach Portal</Link></li>
          </ul>
        </div>

        {/* Column 4: Contact Us */}
        <div>
          <h3 className={styles.colTitle}>Contact Us</h3>
          <ul className={styles.contactList}>
            <li>
              <Phone size={15} className={styles.contactIcon} />
              <span>{contact?.phone || '+91 00000 00000'}</span>
            </li>
            <li>
              <Mail size={15} className={styles.contactIcon} />
              <span>{contact?.email || 'admissions@tfpfootballacademy.local'}</span>
            </li>
            <li>
              <MapPin size={15} className={styles.contactIcon} />
              <span>{contact?.address || 'Configure Address in Admin'}</span>
            </li>
          </ul>
        </div>

        {/* Column 5: Newsletter */}
        <div>
          <h3 className={styles.colTitle}>Academy Updates</h3>
          <p className={styles.newsDesc}>
            Get term dates, holiday camps, trial days, and academy news.
          </p>
          <form onSubmit={handleSubscribe} className={styles.newsForm}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Parent email address"
              aria-label="Email address for newsletter"
              className={styles.newsInput}
            />
            <button type="submit" disabled={loading} aria-label="Subscribe" className={styles.newsSubmit}>
              <Send size={15} />
            </button>
          </form>
          {status.text && (
            <p className={status.type === 'success' ? styles.statusOk : styles.statusErr}>
              {status.type === 'success' && <CheckCircle2 size={13} />}
              <span>{status.text}</span>
            </p>
          )}
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className={styles.bottomBar}>
        <div className={`tp-container ${styles.bottomInner}`}>
          <p>&copy; {new Date().getFullYear()} TFP Football Academy. All Rights Reserved.</p>
          <p className={styles.bottomTag}>Player Development &bull; Confidence &bull; Community</p>
        </div>
      </div>

      {/* Policy Modal */}
      {activePolicy && POLICIES[activePolicy] && (
        <div className={styles.modalBackdrop} role="dialog" aria-modal="true" onClick={() => setActivePolicy(null)}>
          <div className={`tp-glass ${styles.modalCard}`} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h4>{POLICIES[activePolicy].title}</h4>
              <button type="button" onClick={() => setActivePolicy(null)} aria-label="Close dialog" className={styles.modalClose}>
                <X size={18} />
              </button>
            </div>
            <p className={styles.modalBody}>{POLICIES[activePolicy].body}</p>
          </div>
        </div>
      )}
    </footer>
  );
}
