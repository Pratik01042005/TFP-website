'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import {
  ArrowLeft,
  ArrowRight,
  Expand,
  Lightbulb,
  DoorOpen,
  Droplets,
  Car,
  Cctv,
  Coffee,
} from 'lucide-react';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import FacilityExplorerModal from './FacilityExplorerModal';
import styles from './AmenitiesSection.module.css';

gsap.registerPlugin(ScrollTrigger, Flip);

const ICON_MAP = {
  lamp: Lightbulb,
  door: DoorOpen,
  droplets: Droplets,
  car: Car,
  camera: Cctv,
  coffee: Coffee,
};

export default function AmenitiesSection({ amenities = DEFAULT_SITE_CONTENT.amenities }) {
  // Normalize with defaults so image, number, and highlights are always present
  const normalizedAmenities = useMemo(() => {
    const defaults = DEFAULT_SITE_CONTENT.amenities;
    return (amenities?.length ? amenities : defaults).map((item, idx) => {
      const fallback = defaults.find((d) => d.id === item.id) || defaults[idx % defaults.length];
      return {
        ...fallback,
        ...item,
        number: item.number || String(idx + 1).padStart(2, '0'),
        image: item.image || fallback.image,
        highlights: item.highlights || fallback.highlights || [],
      };
    });
  }, [amenities]);

  const [orderedIds, setOrderedIds] = useState(() => normalizedAmenities.map((a) => a.id));
  const [exploringFacility, setExploringFacility] = useState(null);
  const [featuredParallax, setFeaturedParallax] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const headerRef = useRef(null);
  const grassRef = useRef(null);
  const controlsRef = useRef(null);
  const flipStateRef = useRef(null);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    setOrderedIds((prev) => {
      const validIds = normalizedAmenities.map((a) => a.id);
      const preserved = prev.filter((id) => validIds.includes(id));
      const missing = validIds.filter((id) => !preserved.includes(id));
      return [...preserved, ...missing];
    });
  }, [normalizedAmenities]);

  const orderedItems = useMemo(() => {
    const byId = new Map(normalizedAmenities.map((a) => [a.id, a]));
    return orderedIds.map((id) => byId.get(id)).filter(Boolean);
  }, [normalizedAmenities, orderedIds]);

  const featuredItem = orderedItems[0];
  const activeOriginalIndex = Math.max(
    0,
    normalizedAmenities.findIndex((a) => a.id === featuredItem?.id)
  );

  // Cinematic Section Entrance Sequence
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

      const headingLines = headerRef.current?.querySelectorAll('[data-anim-mask]');
      if (headingLines?.length) {
        tl.fromTo(
          headingLines,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.72, stagger: 0.1, ease: 'power3.out' },
          0
        );
      }

      const featuredEl = stageRef.current?.querySelector('[data-featured="true"]');
      const smallEls = stageRef.current?.querySelectorAll('[data-featured="false"]');

      if (featuredEl) {
        tl.fromTo(
          featuredEl,
          { opacity: 0, y: 28, clipPath: 'inset(18% 0% 0% 0% round 22px)' },
          { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 0.85, ease: 'power3.out' },
          0.18
        );
      }

      if (smallEls?.length) {
        tl.fromTo(
          smallEls,
          { opacity: 0, x: 32, y: 18 },
          { opacity: 1, x: 0, y: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out' },
          0.32
        );
      }

      if (controlsRef.current) {
        tl.fromTo(
          controlsRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          0.46
        );
      }

      if (grassRef.current) {
        tl.fromTo(
          grassRef.current,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          0.4
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // GSAP Flip layout transformation whenever featured card changes
  useLayoutEffect(() => {
    if (!flipStateRef.current || !stageRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;

    if (reducedMotion) {
      isAnimatingRef.current = false;
      return;
    }

    Flip.from(state, {
      duration: 0.72,
      ease: 'power3.inOut',
      absolute: true,
      nested: true,
      prune: true,
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });

    // Animate newly featured card's text & image reveal
    const activeCopy = stageRef.current.querySelector('[data-featured-copy]');
    if (activeCopy) {
      gsap.fromTo(
        activeCopy.children,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.16, ease: 'power3.out' }
      );
    }
  }, [orderedIds, reducedMotion]);

  const selectFacility = useCallback(
    (targetId) => {
      if (!targetId || targetId === featuredItem?.id || isAnimatingRef.current) return;
      if (stageRef.current && !reducedMotion) {
        isAnimatingRef.current = true;
        const cards = stageRef.current.querySelectorAll('[data-flip-id]');
        flipStateRef.current = Flip.getState(cards, { props: 'borderColor' });
      }

      setOrderedIds((prev) => {
        const idx = prev.indexOf(targetId);
        if (idx <= 0) return prev;
        return [...prev.slice(idx), ...prev.slice(0, idx)];
      });
    },
    [featuredItem?.id, reducedMotion]
  );

  const handleNext = useCallback(() => {
    if (orderedIds.length < 2) return;
    selectFacility(orderedIds[1]);
  }, [orderedIds, selectFacility]);

  const handlePrev = useCallback(() => {
    if (orderedIds.length < 2) return;
    selectFacility(orderedIds[orderedIds.length - 1]);
  }, [orderedIds, selectFacility]);

  const handleFeaturedMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * -14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setFeaturedParallax({ x, y });
  };

  const resetFeaturedMove = () => setFeaturedParallax({ x: 0, y: 0 });

  return (
    <section id="amenities" ref={sectionRef} className={styles.section}>
      <div className={styles.ambientEmerald} aria-hidden="true" />

      <div className="tp-container">
        {/* Top Header Row: Left Title + Description, Right Circular Arrows */}
        <div className={styles.headerRow}>
          <div ref={headerRef} className={styles.headerLeft}>
            <span className="tp-eyebrow" data-anim-mask>
              Our Amenities
            </span>
            <h2 className={styles.heading}>
              <span className={styles.maskWrap}>
                <span className={styles.maskInner} data-anim-mask>
                  Everything You Need
                </span>
              </span>
              <span className={styles.maskWrap}>
                <span className={styles.maskInner} data-anim-mask>
                  for a <span className="tp-gradient-text">Great Game</span>
                </span>
              </span>
            </h2>
            <p className={styles.subCopy} data-anim-mask>
              Stadium floodlights, clean changing suites, hydration, secure parking, 24/7 CCTV, and courtside refreshments.
            </p>
          </div>

          <div ref={controlsRef} className={styles.controls}>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous facility"
              className={styles.navCircle}
            >
              <ArrowLeft size={17} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next facility"
              className={`${styles.navCircle} ${styles.navCircleNext}`}
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* 6 Horizontal Facility Cards: 1 Large Featured (45%) + 5 Angled Cards */}
        <div ref={stageRef} className={styles.galleryStage}>
          {orderedItems.map((item, idx) => {
            const isFeatured = idx === 0;
            const Icon = ICON_MAP[item.icon] || Lightbulb;

            return (
              <div
                key={item.id}
                data-flip-id={item.id}
                data-featured={isFeatured ? 'true' : 'false'}
                className={`${styles.card} ${isFeatured ? styles.featuredCard : styles.angledCard}`}
                onClick={() => {
                  if (isFeatured) setExploringFacility(item);
                  else selectFacility(item.id);
                }}
                onMouseMove={isFeatured ? handleFeaturedMove : undefined}
                onMouseLeave={isFeatured ? resetFeaturedMove : undefined}
                role="button"
                tabIndex={0}
                aria-label={isFeatured ? `Explore ${item.title}` : `Select ${item.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isFeatured) setExploringFacility(item);
                    else selectFacility(item.id);
                  } else if (e.key === 'ArrowRight') {
                    handleNext();
                  } else if (e.key === 'ArrowLeft') {
                    handlePrev();
                  }
                }}
              >
                {/* Background Facility Image */}
                <div
                  className={styles.imageWrap}
                  style={
                    isFeatured && !reducedMotion
                      ? {
                          transform: `translate3d(${featuredParallax.x}px, ${featuredParallax.y}px, 0) scale(1.06)`,
                        }
                      : undefined
                  }
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes={isFeatured ? '(max-width: 960px) 100vw, 45vw' : '(max-width: 960px) 45vw, 14vw'}
                    priority={idx === 0}
                    className={styles.cardImg}
                  />
                </div>

                {/* Lighting & Scrim */}
                <div className={isFeatured ? styles.featuredScrim : styles.angledScrim} />

                {/* Card Content */}
                {isFeatured ? (
                  <div className={styles.featuredContent} data-featured-copy>
                    <div className={styles.featuredTop}>
                      <span className={styles.bigNumber}>{item.number}</span>
                      <span className={styles.iconPill}>
                        <Icon size={17} />
                      </span>
                    </div>

                    <div className={styles.featuredBottom}>
                      <h3 className={styles.featuredTitle}>{item.title}</h3>
                      <p className={styles.featuredDesc}>{item.description}</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExploringFacility(item);
                        }}
                        className={styles.exploreBtn}
                      >
                        <Expand size={14} />
                        <span>Explore Facility</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.angledContent}>
                    <span className={styles.smallNumber}>{item.number}</span>
                    <div className={styles.angledMeta}>
                      <span className={styles.smallIcon}>
                        <Icon size={15} />
                      </span>
                      <h3 className={styles.smallTitle}>{item.title}</h3>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Progress Indicators */}
        <div className={styles.progressRow}>
          <div className={styles.progressBars} role="tablist" aria-label="Facility slides">
            {normalizedAmenities.map((item, idx) => {
              const isActive = item.id === featuredItem?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${item.number} ${item.title}`}
                  onClick={() => selectFacility(item.id)}
                  className={`${styles.progressSeg} ${isActive ? styles.progressSegActive : ''}`}
                >
                  <span className={styles.segFill} />
                </button>
              );
            })}
          </div>
          <div className={styles.counterReadout}>
            <strong>{String(activeOriginalIndex + 1).padStart(2, '0')}</strong>
            <span>/ {String(normalizedAmenities.length).padStart(2, '0')}</span>
          </div>
        </div>
      </div>

      {/* Bottom Artificial Football Grass Layer */}
      <div ref={grassRef} className={styles.bottomGrass} aria-hidden="true">
        <div className={styles.grassImageWrap}>
          <Image
            src="/assets/images/turf-grass-strip.jpg"
            alt=""
            fill
            sizes="100vw"
            className={styles.grassImg}
          />
        </div>
        <div className={styles.grassFade} />
      </div>

      {/* Interactive Facility Inspector Modal */}
      {exploringFacility && (
        <FacilityExplorerModal
          facility={exploringFacility}
          onClose={() => setExploringFacility(null)}
        />
      )}
    </section>
  );
}
