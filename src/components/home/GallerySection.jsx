'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Expand, Play, Video, Image as ImageIcon, X, ZoomIn } from 'lucide-react';
import { fadeUpVariant, viewportOnce } from '@/animations/motionVariants';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import styles from './GallerySection.module.css';

gsap.registerPlugin(ScrollTrigger);

function getEmbedUrl(url) {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  return null;
}

export default function GallerySection({
  items = DEFAULT_SITE_CONTENT.gallery,
  videos = DEFAULT_SITE_CONTENT.videos,
}) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [mediaTab, setMediaTab] = useState('photos');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current || !trackRef.current || mediaTab !== 'photos') return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const track = trackRef.current;
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 140);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 10%',
          end: () => `+=${Math.max(600, getDistance() * 1.1)}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      return () => tween.kill();
    });

    return () => mm.revert();
  }, [items.length, mediaTab]);

  const scrollTrackBy = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const openLightbox = (idx) => {
    setZoomed(false);
    setLightboxIdx(idx);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    setZoomed(false);
  }, []);

  const nextLightbox = useCallback(() => {
    setZoomed(false);
    setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % items.length));
  }, [items.length]);

  const prevLightbox = useCallback(() => {
    setZoomed(false);
    setLightboxIdx((prev) => (prev === null ? 0 : (prev - 1 + items.length) % items.length));
  }, [items.length]);

  useEffect(() => {
    if (lightboxIdx === null && !activeVideo) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        setActiveVideo(null);
      }
      if (lightboxIdx !== null) {
        if (e.key === 'ArrowRight') nextLightbox();
        if (e.key === 'ArrowLeft') prevLightbox();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, activeVideo, closeLightbox, nextLightbox, prevLightbox]);

  return (
    <section id="gallery" ref={sectionRef} className={styles.section}>
      <div className="tp-container">
        <div className={styles.headerRow}>
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <span className="tp-eyebrow">Player Photos &amp; Videos</span>
            <h2 className={styles.giantTitle}>
              INSIDE <span className="tp-gradient-text">TFP ACADEMY</span>
            </h2>
            <p className={styles.subtitle}>
              Training moments, matchday goals, and our players developing in action.
            </p>
          </motion.div>

          <div className={styles.controls}>
            <div className={styles.mediaSwitch} role="tablist" aria-label="Media gallery view">
              <button
                type="button"
                role="tab"
                aria-selected={mediaTab === 'photos'}
                onClick={() => setMediaTab('photos')}
                className={`${styles.switchBtn} ${mediaTab === 'photos' ? styles.switchActive : ''}`}
              >
                <ImageIcon size={15} />
                <span>Player Photos</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mediaTab === 'videos'}
                onClick={() => setMediaTab('videos')}
                className={`${styles.switchBtn} ${mediaTab === 'videos' ? styles.switchActive : ''}`}
              >
                <Video size={15} />
                <span>Videos ({videos.length})</span>
              </button>
            </div>

            <Link href="/gallery" className={styles.fullLink}>
              Full Gallery
            </Link>

            {mediaTab === 'photos' && (
              <>
                <button
                  type="button"
                  onClick={() => scrollTrackBy(-1)}
                  aria-label="Scroll gallery left"
                  className={`${styles.navCircle} ${styles.mobileOnly}`}
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrackBy(1)}
                  aria-label="Scroll gallery right"
                  className={`${styles.navCircle} ${styles.navCircleActive} ${styles.mobileOnly}`}
                >
                  <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {mediaTab === 'photos' && (
        <div className={styles.trackViewport}>
          <div ref={trackRef} className={styles.track}>
            {items.map((item, idx) => (
              <button
                type="button"
                key={item.id || item.title}
                onClick={() => openLightbox(idx)}
                data-cursor="view"
                className={styles.card}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 84vw, 430px"
                  className={styles.image}
                />
                <div className={styles.cardOverlay}>
                  <div className={styles.cardTop}>
                    <span className={styles.indexNum}>{String(idx + 1).padStart(2, '0')}</span>
                    <span className={styles.category}>{item.category}</span>
                  </div>
                  <div className={styles.cardFooter}>
                    <div>
                      <span className={styles.cardTitle}>{item.title}</span>
                      <p className={styles.cardCap}>{item.caption}</p>
                    </div>
                    <span className={styles.expandIcon}>
                      <Expand size={15} />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Training Videos Showcase Row (Always visible beneath photos or when Videos tab is active) */}
      <div className="tp-container" style={{ marginTop: mediaTab === 'photos' ? '44px' : '0' }}>
        {mediaTab === 'photos' && (
          <div style={{ marginBottom: '20px' }}>
            <span className="tp-eyebrow">Training &amp; Match Highlights</span>
            <h3 style={{ fontSize: 'clamp(1.35rem, 2.4vw, 1.9rem)', fontWeight: 700 }}>
              Watch Academy Training Videos
            </h3>
          </div>
        )}
        <div className={styles.videoGrid}>
          {videos.map((vid) => (
            <button
              type="button"
              key={vid.id || vid.title}
              onClick={() => setActiveVideo(vid)}
              className={`tp-glass tp-glass-hover ${styles.videoCard}`}
            >
              <div className={styles.videoThumbWrap}>
                <Image
                  src={vid.thumbnail || '/assets/images/gallery-pitch-wide.jpg'}
                  alt={vid.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={styles.image}
                />
                <div className={styles.videoScrim} />
                <span className={styles.playCircle}>
                  <Play size={20} fill="currentColor" />
                </span>
                {vid.duration && <span className={styles.durationBadge}>{vid.duration}</span>}
              </div>
              <div className={styles.videoMeta}>
                <span className={styles.videoCat}>{vid.category}</span>
                <h3>{vid.title}</h3>
                <p>{vid.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Photo Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && items[lightboxIdx] && (
          <motion.div
            className={styles.lightbox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={items[lightboxIdx].title}
          >
            <div className={styles.lightboxTop} onClick={(e) => e.stopPropagation()}>
              <span className={styles.counter}>
                {lightboxIdx + 1} / {items.length} — {items[lightboxIdx].title}
              </span>
              <div className={styles.lightboxActions}>
                <button type="button" onClick={() => setZoomed((z) => !z)} aria-label="Toggle zoom" className={styles.lbBtn}>
                  <ZoomIn size={18} />
                </button>
                <button type="button" onClick={closeLightbox} aria-label="Close lightbox" className={styles.lbBtn}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              className={styles.lightboxBody}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchStartX === null) return;
                const diff = touchStartX - e.changedTouches[0].clientX;
                if (diff > 45) nextLightbox();
                if (diff < -45) prevLightbox();
                setTouchStartX(null);
              }}
            >
              <button type="button" onClick={prevLightbox} aria-label="Previous image" className={styles.lbArrow}>
                <ArrowLeft size={20} />
              </button>

              <div className={`${styles.lbImageFrame} ${zoomed ? styles.lbZoomed : ''}`} onClick={() => setZoomed((z) => !z)}>
                <Image src={items[lightboxIdx].image} alt={items[lightboxIdx].title} fill sizes="90vw" className={styles.lbImage} />
              </div>

              <button type="button" onClick={nextLightbox} aria-label="Next image" className={styles.lbArrow}>
                <ArrowRight size={20} />
              </button>
            </div>

            <p className={styles.lbCaption}>{items[lightboxIdx].caption}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            className={styles.lightbox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
          >
            <div className={styles.lightboxTop} onClick={(e) => e.stopPropagation()}>
              <span className={styles.counter}>{activeVideo.title}</span>
              <button type="button" onClick={() => setActiveVideo(null)} aria-label="Close video" className={styles.lbBtn}>
                <X size={18} />
              </button>
            </div>

            <div className={styles.videoModalStage} onClick={(e) => e.stopPropagation()}>
              {getEmbedUrl(activeVideo.videoUrl) ? (
                <iframe
                  src={getEmbedUrl(activeVideo.videoUrl)}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className={styles.videoEmbed}
                />
              ) : activeVideo.videoUrl ? (
                <video src={activeVideo.videoUrl} controls autoPlay className={styles.videoEmbed} />
              ) : (
                <div className={styles.videoPlaceholder}>
                  <Video size={40} className={styles.placeholderIcon} />
                  <h4>Ready for Your Academy Highlight Video</h4>
                  <p>{activeVideo.description}</p>
                </div>
              )}
            </div>

            <p className={styles.lbCaption}>{activeVideo.category} &bull; {activeVideo.duration}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
