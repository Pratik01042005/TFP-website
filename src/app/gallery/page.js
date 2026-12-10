'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Expand, X } from 'lucide-react';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteData';
import { apiClient } from '@/services/apiClient';
import Footer from '@/components/layout/Footer';
import styles from './gallery.module.css';

export default function GalleryPage() {
  const [items, setItems] = useState(DEFAULT_SITE_CONTENT.gallery);
  const [contact, setContact] = useState(DEFAULT_SITE_CONTENT.contact);
  const [filter, setFilter] = useState('All');
  const [activeImg, setActiveImg] = useState(null);

  useEffect(() => {
    apiClient
      .getSiteContent()
      .then((res) => {
        if (res?.content?.gallery) setItems(res.content.gallery);
        if (res?.content?.contact) setContact(res.content.contact);
      })
      .catch(() => {});
  }, []);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = filter === 'All' ? items : items.filter((i) => i.category === filter);

  return (
    <>
      <section className={`tp-section ${styles.page}`}>
        <div className="tp-container">
          <div className={styles.top}>
            <div>
              <span className="tp-eyebrow">Turf Gallery</span>
              <h1 className="tp-section-title">Explore Every Corner of TurfPlay</h1>
            </div>

            <div className={styles.filters}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`${styles.filterBtn} ${filter === cat ? styles.filterActive : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.grid}>
            {filtered.map((item, idx) => (
              <motion.button
                type="button"
                key={item.id || item.title}
                onClick={() => setActiveImg(item)}
                className={styles.card}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={styles.img}
                />
                <div className={styles.overlay}>
                  <span className={styles.badge}>{item.category}</span>
                  <div className={styles.meta}>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.caption}</p>
                    </div>
                    <span className={styles.zoomIcon}>
                      <Expand size={15} />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {activeImg && (
        <div className={styles.modal} onClick={() => setActiveImg(null)} role="dialog" aria-modal="true">
          <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setActiveImg(null)} className={styles.closeBtn} aria-label="Close">
              <X size={18} />
            </button>
            <div className={styles.modalImgWrap}>
              <Image src={activeImg.image} alt={activeImg.title} fill sizes="90vw" className={styles.img} />
            </div>
            <div className={styles.modalInfo}>
              <h3>{activeImg.title}</h3>
              <p>{activeImg.caption}</p>
            </div>
          </div>
        </div>
      )}

      <Footer contact={contact} />
    </>
  );
}
