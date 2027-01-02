import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Full-bleed responsive WebP photographic backdrop with scroll-linked GPU parallax.
 * Generous vertical bleed (-inset-y-28) prevents edge gaps at any viewport or scroll speed.
 */
const ParallaxBackdrop = ({
  desktopSrc,
  mobileSrc,
  alt,
  objectPositionClass = 'object-center',
  kenBurns = false,
  parallaxAmount = 54,
  eager = false,
  overlayClassName = '',
  className = '',
}) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-parallaxAmount, parallaxAmount]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-white ${className}`}
    >
      <motion.div
        style={{ y }}
        className="absolute -inset-y-28 inset-x-0 will-change-transform"
      >
        <picture className="block h-full w-full">
          {mobileSrc && (
            <source media="(max-width: 767px)" srcSet={mobileSrc} type="image/webp" />
          )}
          <img
            src={desktopSrc}
            alt={alt}
            loading="eager"
            decoding={eager ? 'sync' : 'async'}
            fetchPriority={eager ? 'high' : 'auto'}
            className={`h-full w-full object-cover ${objectPositionClass} ${
              kenBurns ? 'hm-ken-burns' : ''
            }`}
          />
        </picture>
      </motion.div>

      {/* Directional light editorial scrim for crisp dark-ink typography contrast */}
      {overlayClassName && (
        <div className={`absolute inset-0 ${overlayClassName}`} />
      )}
    </div>
  );
};

export default ParallaxBackdrop;
