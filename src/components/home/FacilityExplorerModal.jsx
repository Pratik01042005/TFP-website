'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Move, ZoomIn, ZoomOut, RotateCcw, Sparkles } from 'lucide-react';
import styles from './FacilityExplorerModal.module.css';

export default function FacilityExplorerModal({ facility, onClose }) {
  const stageRef = useRef(null);
  const [scale, setScale] = useState(1.15);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const pinchDistance = useRef(null);

  useEffect(() => {
    setScale(1.15);
    setPan({ x: 0, y: 0 });
  }, [facility?.id]);

  useEffect(() => {
    if (!facility) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [facility, onClose]);

  if (!facility) return null;

  const clampPan = (nx, ny, nextScale = scale) => {
    const maxOffset = Math.max(40, (nextScale - 1) * 260);
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, nx)),
      y: Math.max(-maxOffset * 0.7, Math.min(maxOffset * 0.7, ny)),
    };
  };

  const handlePointerDown = (e) => {
    setDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragOrigin.current.x;
    const dy = e.clientY - dragOrigin.current.y;
    setPan(clampPan(dragOrigin.current.panX + dx, dragOrigin.current.panY + dy));
  };

  const handlePointerUp = () => setDragging(false);

  const handleWheel = (e) => {
    e.preventDefault();
    const next = Math.max(1, Math.min(2.6, scale - e.deltaY * 0.0012));
    setScale(next);
    setPan((p) => clampPan(p.x, p.y, next));
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchDistance.current !== null) {
        const delta = (dist - pinchDistance.current) * 0.005;
        setScale((s) => Math.max(1, Math.min(2.6, s + delta)));
      }
      pinchDistance.current = dist;
    }
  };

  const handleTouchEnd = () => {
    pinchDistance.current = null;
  };

  return (
    <AnimatePresence>
      <motion.div
        className={styles.backdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={`Explore ${facility.title}`}
      >
        <div className={styles.topBar}>
          <button type="button" onClick={onClose} className={styles.backBtn}>
            <ArrowLeft size={16} />
            <span>Back to Amenities</span>
          </button>

          <div className={styles.titleMeta}>
            <span className={styles.numBadge}>{facility.number}</span>
            <div>
              <h3>{facility.title}</h3>
              <p>Interactive Facility Inspector &bull; Drag to pan, scroll or pinch to zoom</p>
            </div>
          </div>

          <div className={styles.zoomTools}>
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(1, +(s - 0.25).toFixed(2)))}
              aria-label="Zoom out"
              className={styles.toolBtn}
            >
              <ZoomOut size={16} />
            </button>
            <span className={styles.zoomReadout}>{Math.round(scale * 100)}%</span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2.6, +(s + 0.25).toFixed(2)))}
              aria-label="Zoom in"
              className={styles.toolBtn}
            >
              <ZoomIn size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setScale(1.15);
                setPan({ x: 0, y: 0 });
              }}
              aria-label="Reset view"
              className={styles.toolBtn}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className={`${styles.viewport} ${dragging ? styles.grabbing : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={styles.imageLayer}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
            }}
          >
            <Image
              src={facility.image}
              alt={facility.title}
              fill
              sizes="100vw"
              priority
              className={styles.img}
            />
          </div>

          <div className={styles.dragHint}>
            <Move size={14} />
            <span>Drag to inspect facility details</span>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.detailText}>
            <Sparkles size={16} className={styles.accentIcon} />
            <span>{facility.detail || facility.description}</span>
          </div>
          {Array.isArray(facility.highlights) && (
            <div className={styles.specs}>
              {facility.highlights.map((h) => (
                <span key={h} className={styles.specPill}>{h}</span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
