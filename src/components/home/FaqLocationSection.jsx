'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Minus,
  Phone,
  Mail,
  Send,
  MessageCircle,
  Instagram,
  Youtube,
  Facebook,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import { apiClient } from '@/services/apiClient';
import styles from './FaqLocationSection.module.css';

export default function FaqLocationSection({
  faqs = DEFAULT_SITE_CONTENT.faqs,
  contact = DEFAULT_SITE_CONTENT.contact,
}) {
  const [openId, setOpenId] = useState(faqs[0]?.id || 'faq-1');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Programme & Age Group Advice');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentId, setSentId] = useState('');
  const [err, setErr] = useState('');

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const whatsappHref = `https://wa.me/${(contact?.whatsapp || '910000000000').replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hi TFP Football Academy, I have a question for the coaching team.'
  )}`;

  const handleEnquiry = async (e) => {
    e.preventDefault();
    setErr('');
    setSending(true);
    try {
      const res = await apiClient.submitEnquiry({ name, email, phone, topic, message });
      setSentId(res.enquiry?.enquiryId || 'SENT');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (error) {
      setErr(error.message || 'Could not send enquiry.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className={`tp-section ${styles.section}`}>
      <div id="faq" className={`tp-container ${styles.grid}`}>
        {/* Left: Parent FAQs Accordion */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <span className="tp-eyebrow">Parent FAQs</span>
          <h2 className="tp-section-title">
            Got Questions?
            <br />
            We&apos;re Here to Help
          </h2>

          <div className={styles.faqList} role="region" aria-label="Parent Frequently Asked Questions">
            {faqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className={`${styles.faqItem} ${isOpen ? styles.faqOpen : ''}`}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggle(item.id)}
                    className={styles.faqTrigger}
                  >
                    <span className={styles.faqQ}>{item.question}</span>
                    <span className={styles.faqIcon} aria-hidden="true">
                      {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className={styles.faqCollapse}
                      >
                        <p className={styles.faqA}>{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right: Parent Enquiry Form + WhatsApp & Social Channels */}
        <motion.div
          variants={fadeUpVariant}
          custom={0.1}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <span className="tp-eyebrow">Contact &amp; Enquiries</span>
          <h2 className="tp-section-title">Get in Touch with TFP</h2>

          <div className={`tp-glass ${styles.contactCard}`}>
            {/* Quick Contact & WhatsApp Strip */}
            <div className={styles.quickStrip}>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="tp-btn-primary">
                <MessageCircle size={16} />
                <span>Chat on WhatsApp</span>
              </a>

              <div className={styles.socialRow}>
                <a href={contact?.instagram || 'https://instagram.com'} target="_blank" rel="noreferrer" aria-label="Instagram" className={styles.socBtn}>
                  <Instagram size={16} />
                </a>
                <a href={contact?.youtube || 'https://youtube.com'} target="_blank" rel="noreferrer" aria-label="YouTube" className={styles.socBtn}>
                  <Youtube size={16} />
                </a>
                <a href={contact?.facebook || 'https://facebook.com'} target="_blank" rel="noreferrer" aria-label="Facebook" className={styles.socBtn}>
                  <Facebook size={16} />
                </a>
              </div>
            </div>

            <div className={styles.directMeta}>
              <span><Phone size={14} /> {contact?.phone}</span>
              <span><Mail size={14} /> {contact?.email}</span>
            </div>

            {sentId ? (
              <div className={styles.sentBox}>
                <CheckCircle2 size={28} className={styles.sentIcon} />
                <h4>Enquiry Received ({sentId})</h4>
                <p>Thank you for reaching out. Our academy team will respond shortly.</p>
                <button type="button" onClick={() => setSentId('')} className="tp-btn-secondary">
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquiry} className={styles.enquiryForm}>
                <div className={styles.twoCol}>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Parent / Guardian Name *"
                    className={styles.input}
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile / WhatsApp"
                    className={styles.input}
                  />
                </div>

                <div className={styles.twoCol}>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address *"
                    className={styles.input}
                  />
                  <select value={topic} onChange={(e) => setTopic(e.target.value)} className={styles.input}>
                    <option value="Programme & Age Group Advice">Programme Advice</option>
                    <option value="Trial Session Question">Trial Session Question</option>
                    <option value="Fees & Term Dates">Fees &amp; Term Dates</option>
                    <option value="Goalkeeper / 1-to-1 Coaching">Goalkeeper / 1-to-1</option>
                  </select>
                </div>

                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your child's age or any questions you have... *"
                  className={styles.textarea}
                />

                {err && <p className={styles.errText}>{err}</p>}

                <button type="submit" disabled={sending} className="tp-btn-primary" style={{ width: '100%' }}>
                  {sending ? (
                    <>
                      <Loader2 size={16} className={styles.spin} />
                      <span>Sending Enquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Send Enquiry</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
