// Route-level page component.
import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IconChevronDown, IconChevronLeft, IconChevronRight, IconX } from '@tabler/icons-react';
import { API_ORIGIN } from '../utils/alumniApi';
import marathonImg from '../assets/whatwedo/marathon.webp';
import campImg from '../assets/whatwedo/healthcamp.webp';
import workshopImg from '../assets/whatwedo/healthworkshop.webp';

/**
 * Intentional editorial bento span pattern (repeating 6-tile rhythm)
 * on a 4-column dense grid (2 columns on mobile/tablet).
 * Adapts cleanly for 1–3 photo albums so there are never orphan holes.
 */
const getBentoSpanClass = (index, total) => {
  if (total === 1) return 'col-span-2 lg:col-span-4 row-span-2';
  if (total === 2) return 'col-span-2 row-span-2';
  if (total === 3) {
    if (index === 0) return 'col-span-2 row-span-2';
    return 'col-span-1 lg:col-span-2 row-span-1';
  }
  const slot = index % 6;
  switch (slot) {
    case 0:
      return 'col-span-2 row-span-2'; // Large anchor feature
    case 2:
      return 'col-span-1 row-span-2'; // Tall portrait highlight
    case 4:
      return 'col-span-2 row-span-1'; // Wide horizontal feature
    default:
      return 'col-span-1 row-span-1'; // Standard square-ish tile
  }
};

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleSections, setVisibleSections] = useState({});
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const flatPhotos = useMemo(() => {
    const list = [];
    images.forEach((section) => {
      section.link.forEach((url, index) => {
        list.push({ url, alt: `${section.title} ${index + 1}`, title: section.title });
      });
    });
    return list;
  }, [images]);

  const showPrev = useCallback(() => {
    setLightboxIdx((prev) =>
      prev === null ? null : (prev - 1 + flatPhotos.length) % flatPhotos.length
    );
  }, [flatPhotos.length]);

  const showNext = useCallback(() => {
    setLightboxIdx((prev) =>
      prev === null ? null : (prev + 1) % flatPhotos.length
    );
  }, [flatPhotos.length]);

  const handleArrow = (id) => {
    setVisibleSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    fetchGallery();
  }, []);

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

  const activePhoto = lightboxIdx !== null ? flatPhotos[lightboxIdx] : null;

  const fetchGallery = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_ORIGIN}/api/gallery`);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setImages(data);
    } catch (err) {
      console.error('Error fetching gallery:', err);
      setError('Unable to load gallery photos right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-white">
      {/* Compact Editorial Gallery Hero */}
      <div className="relative overflow-hidden bg-[#F4F7FF] border-b border-[#19378C]/10 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        {/* Abstract healthcare-inspired line illustrations in hero background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 280"
          className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.07]"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="140" cy="40" r="110" stroke="#19378C" strokeWidth="2" />
          <circle cx="140" cy="40" r="76" stroke="#17399D" strokeWidth="1.5" strokeDasharray="6 6" />
          <path d="M520 34h18v20h20v18h-20v20h-18V72h-20V54h20V34Z" stroke="#19378C" strokeWidth="2" />
          <path d="M1080 200c-54-30-78-92-54-148" stroke="#159957" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 240C200 180 340 260 480 210" stroke="#17399D" strokeWidth="1.8" strokeDasharray="8 8" />
        </svg>

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#159957]">
              Moments That Matter
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#19378C] leading-[1.1] tracking-tight">
              Our Journey Through Moments
            </h1>

            {/* Small animated ECG waveform */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 24"
              className="mt-3 h-5 w-36 sm:w-44 text-[#159957]"
              fill="none"
            >
              <motion.path
                d="M2 12h48l6-7 6 14 7-17 7 20 6-12 5 2h91"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>

            <p className="mt-3 text-[#475569] text-sm sm:text-base leading-relaxed max-w-lg">
              A collection of memories, initiatives and experiences that define Aarogya Club,
              NIT Jalandhar.
            </p>
          </motion.div>

          {/* Right Compact Event Photography Collage + Small Floating Thumbnails */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative w-full max-w-md mx-auto lg:max-w-none"
          >
            <div className="grid grid-cols-12 gap-2.5 sm:gap-3 h-[210px] sm:h-[240px] lg:h-[260px]">
              <div className="col-span-7 h-full min-h-0 rounded-[20px] overflow-hidden border-2 border-white bg-white shadow-card">
                <img
                  src={marathonImg}
                  alt="NITJ Half Marathon highlights"
                  className="w-full h-full object-cover object-[center_40%]"
                />
              </div>
              <div className="col-span-5 grid grid-rows-2 gap-2.5 sm:gap-3 h-full min-h-0">
                <div className="h-full min-h-0 rounded-[20px] overflow-hidden border-2 border-white bg-white shadow-soft">
                  <img
                    src={campImg}
                    alt="Health checkup camp moments"
                    className="w-full h-full object-cover object-[center_30%]"
                  />
                </div>
                <div className="h-full min-h-0 rounded-[20px] overflow-hidden border-2 border-white bg-white shadow-soft">
                  <img
                    src={workshopImg}
                    alt="Blood donation camp moments"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Small floating photographic thumbnails */}
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block absolute -left-4 bottom-2 w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-lift -rotate-6 bg-white"
            >
              <img src={campImg} alt="" className="w-full h-full object-cover" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="hidden sm:block absolute -right-2 top-2 w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-lift rotate-6 bg-white"
            >
              <img src={workshopImg} alt="" className="w-full h-full object-cover" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Gallery Albums */}
      <div className="max-w-7xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        {loading && (
          <div className="space-y-6">
            {[1, 2].map((key) => (
              <div
                key={key}
                className="bg-white border border-[#E5E7EB] rounded-[28px] p-5 sm:p-7 animate-pulse"
              >
                <div className="h-6 w-56 bg-[#E5E7EB] rounded-full mb-5" />
                <div className="grid grid-cols-2 lg:grid-cols-4 auto-rows-[160px] sm:auto-rows-[190px] grid-flow-dense gap-3.5 sm:gap-4">
                  <div className="col-span-2 row-span-2 bg-[#F4F7FF] rounded-[20px]" />
                  <div className="col-span-1 row-span-1 bg-[#F4F7FF] rounded-[20px]" />
                  <div className="col-span-1 row-span-2 bg-[#F4F7FF] rounded-[20px]" />
                  <div className="col-span-1 row-span-1 bg-[#F4F7FF] rounded-[20px]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="bg-[#F4F7FF] border border-[#19378C]/10 rounded-[28px] p-10 text-center max-w-lg mx-auto">
            <p className="text-[#182230] font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchGallery}
              className="mt-4 inline-flex items-center justify-center rounded-full bg-[#17399D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#19378C] transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-6 sm:space-y-7">
            {images.map((image, sectionIndex) => {
              const isCollapsed = Boolean(visibleSections[image._id]);
              return (
                <motion.div
                  key={image._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.06 }}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(sectionIndex * 0.06, 0.22),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="bg-white border border-[#19378C]/10 rounded-[28px] shadow-soft overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => handleArrow(image._id)}
                    aria-expanded={!isCollapsed}
                    className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-4 text-left hover:bg-[#F4F7FF] transition-colors cursor-pointer"
                  >
                    <h2 className="text-lg sm:text-xl font-semibold text-[#19378C]">
                      {image.title}
                    </h2>

                    <div className="w-9 h-9 rounded-full border border-[#19378C]/15 bg-white flex items-center justify-center text-[#19378C] shrink-0">
                      <motion.span
                        animate={{ rotate: isCollapsed ? -90 : 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-flex items-center justify-center"
                      >
                        <IconChevronDown size={17} />
                      </motion.span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.24, ease: 'easeOut' },
                        }}
                        className="overflow-hidden border-t border-[#E5E7EB]"
                      >
                        {/* Intentional Bento CSS Grid with consistent gaps & corner radius */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 auto-rows-[148px] sm:auto-rows-[185px] lg:auto-rows-[205px] grid-flow-dense gap-3.5 sm:gap-4 p-4 sm:p-6">
                          {image.link.map((imgUrl, index) => (
                            <motion.button
                              key={imgUrl}
                              type="button"
                              initial={{ opacity: 0, y: 14, scale: 0.97 }}
                              whileInView={{ opacity: 1, y: 0, scale: 1 }}
                              viewport={{ once: true, amount: 0.06 }}
                              transition={{
                                duration: 0.34,
                                delay: (index % 6) * 0.04,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              whileHover={{ y: -3 }}
                              onClick={() => {
                                const idx = flatPhotos.findIndex((p) => p.url === imgUrl);
                                setLightboxIdx(idx >= 0 ? idx : 0);
                              }}
                              className={`group relative w-full h-full overflow-hidden rounded-[20px] border border-[#19378C]/10 bg-[#F4F7FF] shadow-soft hover:shadow-card transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#17399D] cursor-pointer ${getBentoSpanClass(
                                index,
                                image.link.length
                              )}`}
                            >
                              <img
                                src={imgUrl}
                                alt={`${image.title} ${index + 1}`}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Preview with Smooth Open/Close Animation */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-[#182230]/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close image preview"
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            >
              <IconX size={20} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous image"
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            >
              <IconChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            >
              <IconChevronRight size={22} />
            </button>

            <motion.div
              key={activePhoto.url}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-3 max-w-[82vw]"
            >
              <img
                src={activePhoto.url}
                alt={activePhoto.alt}
                className="max-h-[78vh] max-w-full rounded-[24px] object-contain"
              />
              <div className="flex items-center gap-3 text-sm">
                <p className="text-white font-medium">{activePhoto.title}</p>
                <span className="text-white/70 text-xs">
                  {lightboxIdx + 1} / {flatPhotos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Gallery;
