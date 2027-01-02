import { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

/**
 * Editorial photograph reveal driven by an IntersectionObserver on the unclipped
 * outer figure so tall portraits and overlapping frames always trigger reliably.
 */
const ClipRevealImage = ({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[3/4]',
  objectPositionClass = 'object-center',
  className = '',
  delay = 0,
  parallaxOffset = 18,
  direction = 'up',
}) => {
  const wrapperRef = useRef(null);
  const isInView = useInView(wrapperRef, {
    once: true,
    amount: 'some',
    margin: '0px 0px -4% 0px',
  });

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [parallaxOffset, -parallaxOffset]);

  const hiddenClip =
    direction === 'left'
      ? 'inset(0% 100% 0% 0%)'
      : direction === 'right'
        ? 'inset(0% 0% 0% 100%)'
        : 'inset(100% 0% 0% 0%)';

  return (
    <motion.figure
      ref={wrapperRef}
      style={{ y }}
      className={`group relative will-change-transform ${className}`}
    >
      <motion.div
        initial={{ clipPath: hiddenClip, opacity: 0.25 }}
        animate={
          isInView
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : { clipPath: hiddenClip, opacity: 0.25 }
        }
        transition={{
          duration: 0.85,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`relative w-full overflow-hidden border border-[#19378C]/10 bg-[#E8EEF8] shadow-[0_14px_34px_-16px_rgba(25,55,140,0.22)] ${aspectClass}`}
      >
        <motion.img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          initial={{ scale: 1.07 }}
          animate={isInView ? { scale: 1 } : { scale: 1.07 }}
          transition={{
            duration: 1.1,
            delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${objectPositionClass}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101C35]/20 via-transparent to-transparent"
        />
      </motion.div>

      {caption && (
        <figcaption className="mt-3 text-[11px] font-normal uppercase tracking-[0.2em] text-[#475569]">
          {caption}
        </figcaption>
      )}
    </motion.figure>
  );
};

export default ClipRevealImage;
