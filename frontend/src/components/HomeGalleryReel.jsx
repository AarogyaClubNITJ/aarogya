import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Marquee from 'react-fast-marquee';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

import marathonImg from '../assets/whatwedo/marathon.webp';
import campImg from '../assets/whatwedo/healthcamp.jpg';
import workshopImg from '../assets/whatwedo/healthworkshop.jpeg';
import eventImg from '../assets/whatwedo/image.png';

const fallbackPhotos = [
  { url: marathonImg, title: 'NITJ Half Marathon' },
  { url: campImg, title: 'Health Checkup Camp' },
  { url: workshopImg, title: 'Blood Donation Drive' },
  { url: eventImg, title: 'NITJ Half Marathon' },
];

const HomeGalleryReel = () => {
  const [photos, setPhotos] = useState(fallbackPhotos);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    let active = true;

    const loadGallery = async () => {
      try {
        const res = await fetch('https://aarogya-7put.onrender.com/api/gallery');
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data) || !active) return;

        // Round-robin across event folders so adjacent ribbon photos always vary
        const buckets = data
          .filter((s) => Array.isArray(s.link) && s.link.length > 0)
          .map((s) => ({
            title: s.title || 'Aarogya Event',
            urls: s.link.filter(Boolean),
          }));

        const interleaved = [];
        const maxLen = Math.max(0, ...buckets.map((b) => b.urls.length));
        for (let i = 0; i < maxLen && interleaved.length < 24; i++) {
          for (const bucket of buckets) {
            if (bucket.urls[i] && interleaved.length < 24) {
              interleaved.push({ url: bucket.urls[i], title: bucket.title });
            }
          }
        }

        if (interleaved.length >= 4 && active) {
          setPhotos(interleaved);
        }
      } catch {
        // Keep local fallback photos silently
      }
    };

    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setLightboxIdx((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  }, [photos.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, showPrev, showNext]);

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  return (
    <section
      aria-label="Event Gallery Ribbon"
      className="relative w-full bg-white border-t border-slate-200/80 py-3.5 sm:py-4 overflow-hidden"
    >
      {/* Edge ribbon fades */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 bg-gradient-to-r from-white to-transparent z-10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 bg-gradient-to-l from-white to-transparent z-10"
        aria-hidden="true"
      />

      <Marquee autoFill pauseOnHover speed={36} gradient={false}>
        {photos.map((item, idx) => (
          <button
            key={`${item.url}-${idx}`}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group relative mx-2.5 sm:mx-3 h-36 sm:h-48 w-56 sm:w-72 shrink-0 overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100 shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] cursor-pointer"
          >
            <img
              src={item.url}
              alt={item.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
              <span className="text-white text-xs font-semibold text-left line-clamp-1">
                {item.title}
              </span>
            </div>
          </button>
        ))}
      </Marquee>

      {/* Lightbox with Chevron Navigation */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close image preview"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            >
              <X size={20} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous image"
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            >
              <ChevronRight size={24} />
            </button>

            <motion.div
              key={lightboxIdx}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-3 max-w-[82vw]"
            >
              <img
                src={activePhoto.url}
                alt={activePhoto.title}
                className="max-h-[78vh] max-w-full rounded-2xl shadow-2xl object-contain"
              />
              <div className="flex items-center gap-3 text-sm">
                <p className="text-white font-medium">{activePhoto.title}</p>
                <span className="text-white/60 text-xs">
                  {lightboxIdx + 1} / {photos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default HomeGalleryReel;
