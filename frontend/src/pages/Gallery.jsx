// Route-level page component.
import { useEffect, useState, useCallback, useMemo } from 'react';
import { IconChevronDown, IconChevronLeft, IconChevronRight, IconX } from '@tabler/icons-react';
import { API_ORIGIN } from '../utils/alumniApi';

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
    <section className="min-h-screen bg-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#159957]">
            Event Gallery
          </p>
          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#173B70]">
            Moments from Our Drives
          </h1>
          <p className="mt-3 text-[#667085] text-sm sm:text-base leading-relaxed">
            Photos from our blood donation camps, marathons, and health workshops at NIT Jalandhar.
          </p>
        </div>

        {loading && (
          <div className="space-y-6">
            {[1, 2].map((key) => (
              <div
                key={key}
                className="bg-white border border-[#E5E7EB] rounded-[10px] p-6 sm:p-8 animate-pulse"
              >
                <div className="h-6 w-56 bg-[#E5E7EB] rounded mb-6" />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {[1, 2, 3].map((tile) => (
                    <div key={tile} className="aspect-[4/3] bg-[#F7F9F8] rounded-[8px]" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="bg-[#F7F9F8] border border-[#E5E7EB] rounded-[10px] p-10 text-center max-w-lg mx-auto">
            <p className="text-[#182230] font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchGallery}
              className="mt-4 inline-flex items-center justify-center rounded-[6px] bg-[#173B70] px-5 py-2 text-sm font-medium text-white hover:bg-[#122F5B] transition-colors"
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
                <div
                  key={image._id}
                  className="bg-white border border-[#E5E7EB] rounded-[10px] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => handleArrow(image._id)}
                    aria-expanded={!isCollapsed}
                    className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-4 text-left hover:bg-[#F7F9F8] transition-colors"
                  >
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h2 className="text-lg sm:text-xl font-semibold text-[#173B70]">
                        {image.title}
                      </h2>
                      {/* <span className="text-xs font-medium text-[#667085]">
                        {image.link.length} {image.link.length === 1 ? 'photo' : 'photos'}
                      </span> */}
                    </div>

                    <div className="w-8 h-8 rounded-[6px] border border-[#E5E7EB] bg-white flex items-center justify-center text-[#667085] shrink-0">
                      <IconChevronDown
                        size={17}
                        className={`transition-transform duration-200 ${
                          isCollapsed ? '-rotate-90' : 'rotate-0'
                        }`}
                      />
                    </div>
                  </button>

                  {!isCollapsed && (
                    <div className="border-t border-[#E5E7EB]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 p-5 sm:p-7">
                        {image.link.map((imgUrl, index) => (
                          <button
                            key={imgUrl}
                            type="button"
                            onClick={() => {
                              const idx = flatPhotos.findIndex((p) => p.url === imgUrl);
                              setLightboxIdx(idx >= 0 ? idx : 0);
                            }}
                            className="group relative w-full aspect-[4/3] overflow-hidden rounded-[8px] border border-[#E5E7EB] bg-[#F7F9F8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#173B70]"
                          >
                            <img
                              src={imgUrl}
                              alt={`${image.title} ${index + 1}`}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Preview */}
      {activePhoto && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-[#182230]/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close image preview"
            className="absolute top-5 right-5 w-10 h-10 rounded-[6px] bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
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
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[6px] bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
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
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-[6px] bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
          >
            <IconChevronRight size={22} />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center gap-3 max-w-[82vw]"
          >
            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              className="max-h-[78vh] max-w-full rounded-[8px] object-contain"
            />
            <div className="flex items-center gap-3 text-sm">
              <p className="text-white font-medium">{activePhoto.title}</p>
              <span className="text-white/70 text-xs">
                {lightboxIdx + 1} / {flatPhotos.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;
