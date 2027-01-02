import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Scroll-driven athletic running-track lane lines with a subtle static guide track
 * underneath so the lines always look complete even before/during scroll.
 */
const TrackLine = ({
  variant = 'diagonal',
  className = '',
  accent = '#D99A1E',
}) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 95%', 'end 35%'],
  });

  const primaryLength = useTransform(scrollYProgress, [0, 0.78], [0.15, 1]);
  const secondaryLength = useTransform(scrollYProgress, [0.05, 0.9], [0.1, 1]);
  const laneThreeLength = useTransform(scrollYProgress, [0.12, 0.95], [0.08, 1]);

  if (variant === 'straight') {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
      >
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          preserveAspectRatio="none"
          className="h-10 w-full sm:h-12"
        >
          {/* Faint static guide track */}
          <path d="M0 14 H1440" stroke="rgba(25,55,140,0.14)" strokeWidth="1" />
          <path d="M0 24 H1440" stroke="rgba(217,154,30,0.22)" strokeWidth="1.5" strokeDasharray="18 10" />
          <path d="M0 34 H1440" stroke="rgba(21,155,98,0.2)" strokeWidth="1" />

          {/* Animated active lanes */}
          <motion.path
            d="M0 14 H1440"
            stroke="rgba(25,55,140,0.45)"
            strokeWidth="1.1"
            style={{ pathLength: secondaryLength }}
          />
          <motion.path
            d="M0 24 H1440"
            stroke={accent}
            strokeWidth="2.2"
            strokeDasharray="18 10"
            style={{ pathLength: primaryLength }}
          />
          <motion.path
            d="M0 34 H1440"
            stroke="rgba(21,155,98,0.78)"
            strokeWidth="1.3"
            style={{ pathLength: laneThreeLength }}
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <path
          d="M-60 198 C 280 176, 560 108, 980 86 C 1220 74, 1380 54, 1500 22"
          stroke="rgba(25,55,140,0.12)"
          strokeWidth="1.2"
        />
        <motion.path
          d="M-60 198 C 280 176, 560 108, 980 86 C 1220 74, 1380 54, 1500 22"
          stroke="rgba(25,55,140,0.4)"
          strokeWidth="1.2"
          style={{ pathLength: secondaryLength }}
        />
        <motion.path
          d="M-60 182 C 280 160, 560 92, 980 70 C 1220 58, 1380 38, 1500 6"
          stroke={accent}
          strokeWidth="2.2"
          style={{ pathLength: primaryLength }}
        />
        <motion.path
          d="M-60 214 C 280 192, 560 124, 980 102 C 1220 90, 1380 70, 1500 38"
          stroke="rgba(21,155,98,0.78)"
          strokeWidth="1.4"
          strokeDasharray="10 12"
          style={{ pathLength: laneThreeLength }}
        />
      </svg>
    </div>
  );
};

export default TrackLine;
