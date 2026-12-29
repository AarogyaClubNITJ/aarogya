import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight, Images, X } from 'lucide-react';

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
      const apiUrl = 'https://aarogya-7put.onrender.com';
      const response = await fetch(`${apiUrl}/api/gallery`);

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
    <section className="min-h-screen bg-gradient-to-b from-[#EFF6FF]/70 via-white to-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] text-xs font-bold">
            <Images size={13} />
            Event Gallery
          </span>
          <h1 className="mt-3.5 font-display text-3xl sm:text-5xl font-extrabold text-[#1E3A8A]">
            Moments from Our Drives
          </h1>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Photos from our blood donation camps, marathons, and health workshops at NIT Jalandhar.
          </p>
        </div>

        {loading && (
          <div className="space-y-6">
            {[1, 2].map((key) => (
              <div
                key={key}
                className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-soft animate-pulse"
              >
                <div className="h-7 w-56 bg-slate-200 rounded-lg mb-6" />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {[1, 2, 3].map((tile) => (
                    <div key={tile} className="aspect-[4/3] bg-slate-200 rounded-2xl" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center shadow-soft max-w-lg mx-auto">
            <p className="text-slate-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchGallery}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-6">
            {images.map((image) => {
              const isCollapsed = Boolean(visibleSections[image._id]);
              return (
                <motion.div
                  key={image._id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="bg-white border border-slate-200 rounded-2xl shadow-card overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => handleArrow(image._id)}
                    aria-expanded={!isCollapsed}
                    className="w-full flex items-center justify-between gap-4 px-6 sm:px-8 py-5 text-left hover:bg-[#EFF6FF]/60 transition-colors"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1E3A8A]">
                        {image.title}
                      </h2>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309]">
                        {image.link.length} {image.link.length === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>

                    <div className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-300 ${
                          isCollapsed ? '-rotate-90' : 'rotate-0'
                        }`}
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden border-t border-slate-100"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 p-6 sm:p-8">
                          {image.link.map((imgUrl, index) => (
                            <button
                              key={imgUrl}
                              type="button"
                              onClick={() => {
                                const idx = flatPhotos.findIndex((p) => p.url === imgUrl);
                                setLightboxIdx(idx >= 0 ? idx : 0);
                              }}
                              className="group relative w-full aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                            >
                              <img
                                src={imgUrl}
                                alt={`${image.title} ${index + 1}`}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-[#082926]/0 group-hover:bg-[#082926]/15 transition-colors duration-300" />
                            </button>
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

      {/* Lightbox Preview with Chevrons */}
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
                alt={activePhoto.alt}
                className="max-h-[78vh] max-w-full rounded-2xl shadow-2xl object-contain"
              />
              <div className="flex items-center gap-3 text-sm">
                <p className="text-white font-medium">{activePhoto.title}</p>
                <span className="text-white/60 text-xs">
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
