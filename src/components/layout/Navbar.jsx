'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, MessageCircle, Menu, X } from 'lucide-react';
import { useMagnetic } from '@/hooks/useMagnetic';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { id: 'about', label: 'About TFP', href: '/#about' },
  { id: 'programmes', label: 'Programmes', href: '/#programmes' },
  { id: 'coaches', label: 'Coaches', href: '/#coaches' },
  { id: 'gallery', label: 'Photos & Videos', href: '/#gallery' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
];

export default function Navbar({ contact = DEFAULT_SITE_CONTENT.contact }) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const waMag = useMagnetic(0.18);
  const trialMag = useMagnetic(0.22);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (pathname !== '/') {
      if (pathname.startsWith('/booking')) setActiveSection('book-trial');
      else if (pathname.startsWith('/pricing')) setActiveSection('programmes');
      else if (pathname.startsWith('/gallery')) setActiveSection('gallery');
      else setActiveSection('');
      return;
    }

    const sectionIds = ['home', ...NAV_LINKS.map((l) => l.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      if (window.__turfplayLenis) {
        window.__turfplayLenis.scrollTo(target, { offset: -84 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleNavClick = (e, item) => {
    setMobileOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      setActiveSection(item.id);
      scrollToSection(item.id);
    } else {
      router.push(item.href);
    }
  };

  const handleTrialClick = (e) => {
    setMobileOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      scrollToSection('book-trial');
    }
  };

  const whatsappUrl = `https://wa.me/${(contact?.whatsapp || '910000000000').replace(/\D/g, '')}?text=${encodeURIComponent('Hi TFP Football Academy, I would like to enquire about programmes and booking a trial.')}`;

  return (
    <motion.header
      className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={`tp-container ${styles.inner}`}>
        {/* Brand Logo */}
        <Link href="/" className={styles.logo} aria-label="TFP Football Academy Home">
          <span className={styles.logoIcon} aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none">
              <circle cx="16" cy="16" r="14" stroke="#00E676" strokeWidth="2" fill="rgba(0, 230, 118, 0.14)" />
              <polygon points="16,8 21,12 19,19 13,19 11,12" fill="#00E676" />
              <path d="M16 2v6M29 12l-8 0M24 27l-5-8M8 27l5-8M3 12l8 0" stroke="#A3FF4A" strokeWidth="1.4" />
            </svg>
          </span>
          <span className={styles.logoWord}>
            TFP <span>Academy</span>
          </span>
        </Link>

        {/* Center Navigation Pills */}
        <nav className={styles.nav} aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    className={styles.activePill}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className={styles.actions}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            ref={waMag.ref}
            style={waMag.style}
            onMouseMove={waMag.onMouseMove}
            onMouseLeave={waMag.onMouseLeave}
            className={styles.checkBtn}
          >
            <MessageCircle size={16} />
            <span>WhatsApp</span>
          </a>

          <Link
            href="/#book-trial"
            onClick={handleTrialClick}
            ref={trialMag.ref}
            style={trialMag.style}
            onMouseMove={trialMag.onMouseMove}
            onMouseLeave={trialMag.onMouseLeave}
            className={styles.bookBtn}
          >
            <span>Book Free Trial</span>
            <ArrowRight size={16} />
          </Link>

          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className={styles.mobileDrawer}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.mobileInner}>
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`${styles.mobileLink} ${activeSection === item.id ? styles.mobileLinkActive : ''}`}
                >
                  {item.label}
                </Link>
              ))}
              <div className={styles.mobileActions}>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="tp-btn-secondary" onClick={() => setMobileOpen(false)}>
                  <MessageCircle size={16} />
                  WhatsApp
                </a>
                <Link href="/#book-trial" className="tp-btn-primary" onClick={handleTrialClick}>
                  Book Free Trial <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
