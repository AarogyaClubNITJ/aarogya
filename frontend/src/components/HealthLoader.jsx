import { motion } from 'motion/react';
import {
  IconActivity,
  IconBike,
  IconCalendarEvent,
  IconDeviceLaptop,
  IconDroplet,
  IconFirstAidKit,
  IconHeart,
  IconHeartbeat,
  IconLeaf,
  IconPill,
  IconRun,
  IconShieldPlus,
  IconStethoscope,
} from '@tabler/icons-react';

// Shared floating healthcare & campus motif set (same as LinkPage)
export const HEALTH_BG_ICONS = [
  { Icon: IconHeartbeat, className: 'top-[7%] left-[6%] -rotate-12 text-[#17399D] opacity-[0.11]', size: 40 },
  { Icon: IconDroplet, className: 'top-[14%] left-[22%] rotate-12 text-[#E11D48] opacity-[0.09]', size: 28 },
  { Icon: IconRun, className: 'top-[8%] right-[19%] -rotate-6 text-[#159957] opacity-[0.11]', size: 44 },
  { Icon: IconDeviceLaptop, className: 'top-[16%] right-[6%] rotate-12 text-[#19378C] opacity-[0.10]', size: 36 },
  { Icon: IconActivity, className: 'top-[33%] left-[9%] rotate-6 text-[#159957] opacity-[0.10]', size: 42 },
  { Icon: IconHeart, className: 'top-[44%] left-[3%] -rotate-12 text-[#E11D48] opacity-[0.09]', size: 30 },
  { Icon: IconStethoscope, className: 'top-[36%] right-[8%] rotate-12 text-[#19378C] opacity-[0.10]', size: 40 },
  { Icon: IconShieldPlus, className: 'top-[56%] left-[12%] rotate-12 text-[#17399D] opacity-[0.09]', size: 34 },
  { Icon: IconLeaf, className: 'top-[62%] right-[5%] -rotate-12 text-[#159957] opacity-[0.10]', size: 36 },
  { Icon: IconCalendarEvent, className: 'bottom-[22%] left-[5%] -rotate-6 text-[#19378C] opacity-[0.09]', size: 34 },
  { Icon: IconFirstAidKit, className: 'bottom-[18%] right-[16%] rotate-6 text-[#E11D48] opacity-[0.08]', size: 32 },
  { Icon: IconBike, className: 'bottom-[8%] left-[18%] rotate-6 text-[#159957] opacity-[0.09]', size: 40 },
  { Icon: IconPill, className: 'bottom-[9%] right-[7%] -rotate-12 text-[#17399D] opacity-[0.10]', size: 30 },
  { Icon: IconHeartbeat, className: 'bottom-[5%] left-[47%] rotate-3 text-[#19378C] opacity-[0.08]', size: 38 },
];

const ECG_PATH =
  'M 4,40 L 66,40 L 78,28 L 88,50 L 100,12 L 112,68 L 124,30 L 134,40 L 194,40 L 206,28 L 216,50 L 228,12 L 240,68 L 252,30 L 262,40 L 316,40';

const HealthLoader = ({ fullScreen = true, message = 'Loading Aarogya…' }) => {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={message}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
      className={`${
        fullScreen
          ? 'fixed inset-0 z-[100] min-h-screen'
          : 'relative w-full min-h-[260px] rounded-3xl'
      } overflow-hidden flex flex-col items-center justify-center bg-[#F4F7FF] px-6 font-Registan`}
    >
      {/* Floating healthcare & campus icons */}
      <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#17399D]/[0.08] blur-3xl" />
        <span className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#159957]/[0.08] blur-3xl" />

        {HEALTH_BG_ICONS.map(({ Icon, className, size }, idx) => (
          <motion.span
            key={idx}
            animate={{
              y: idx % 2 === 0 ? [-7, 7, -7] : [7, -7, 7],
              x: idx % 3 === 0 ? [-4, 4, -4] : [3, -3, 3],
              rotate: idx % 2 === 0 ? [-4, 4, -4] : [4, -4, 4],
            }}
            transition={{
              duration: 5 + (idx % 5) * 0.9,
              delay: (idx % 4) * 0.35,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute will-change-transform ${className}`}
          >
            <Icon size={size} stroke={1.4} />
          </motion.span>
        ))}
      </div>

      {/* Filling ECG Waveform + Minimal Loading Text */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative w-[260px] sm:w-[340px] h-[72px] sm:h-[84px]">
          <svg
            viewBox="0 0 320 80"
            className="w-full h-full overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ecg-fill-gradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#19378C" />
                <stop offset="55%" stopColor="#17399D" />
                <stop offset="100%" stopColor="#159957" />
              </linearGradient>
              <filter id="ecg-glow" x="-10%" y="-40%" width="120%" height="180%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Unfilled faint baseline ECG track */}
            <path
              d={ECG_PATH}
              stroke="#19378C"
              strokeOpacity="0.14"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Animated filling ECG stroke */}
            <motion.path
              d={ECG_PATH}
              stroke="url(#ecg-fill-gradient)"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#ecg-glow)"
              initial={{ pathLength: 0, opacity: 0.9 }}
              animate={{
                pathLength: [0, 1, 1],
                opacity: [0.95, 1, 0],
              }}
              transition={{
                duration: 1.9,
                times: [0, 0.78, 1],
                repeat: Infinity,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </svg>
        </div>

        <p className="mt-3 text-sm sm:text-base font-semibold tracking-wide text-[#19378C]">
          {message}
        </p>
      </div>
    </motion.div>
  );
};

export default HealthLoader;
