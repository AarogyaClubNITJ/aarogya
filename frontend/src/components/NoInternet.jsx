import { motion } from 'motion/react';
import { IconRefresh, IconWifiOff } from '@tabler/icons-react';
import { HEALTH_BG_ICONS } from './HealthLoader';

const NoInternet = ({ onRetry }) => {
  const handleRetry = () => {
    if (typeof onRetry === 'function') {
      onRetry();
      return;
    }
    window.location.reload();
  };

  return (
    <motion.div
      role="alert"
      aria-live="assertive"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="fixed inset-0 z-[110] min-h-screen overflow-hidden flex flex-col items-center justify-center bg-[#F4F7FF] px-6 font-Registan text-center"
    >
      {/* Shared floating healthcare & campus background icons */}
      <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#17399D]/[0.07] blur-3xl" />
        <span className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#E11D48]/[0.06] blur-3xl" />

        {HEALTH_BG_ICONS.map(({ Icon, className, size }, idx) => (
          <motion.span
            key={idx}
            animate={{ y: idx % 2 === 0 ? [-4, 4, -4] : [4, -4, 4] }}
            transition={{
              duration: 7 + (idx % 4) * 1.1,
              delay: (idx % 3) * 0.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute will-change-transform ${className}`}
          >
            <Icon size={size} stroke={1.4} />
          </motion.span>
        ))}
      </div>

      {/* Offline Status Content */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-white border border-[#E11D48]/20 shadow-card flex items-center justify-center text-[#E11D48]">
          <IconWifiOff size={30} stroke={1.8} aria-hidden="true" />
        </div>

        {/* Broken / flatlined ECG line — visual contrast to the live loading pulse */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 36"
          className="mt-5 h-8 w-[220px] sm:w-[260px]"
          fill="none"
        >
          <path
            d="M4 18h78l6-7 6 14 7-18 6 22 5-11h14"
            stroke="#19378C"
            strokeOpacity="0.35"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M142 18h28"
            stroke="#E11D48"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
          <path
            d="M182 18h94"
            stroke="#19378C"
            strokeOpacity="0.22"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>

        <h1 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-[#19378C] leading-tight">
          No internet connection
        </h1>
        <p className="mt-2.5 text-sm sm:text-[15px] text-[#667085] leading-relaxed max-w-xs">
          Check your Wi-Fi or mobile data and try again.
        </p>

        <button
          type="button"
          onClick={handleRetry}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#17399D] px-7 py-3 text-sm font-semibold text-white shadow-card transition-all duration-200 hover:bg-[#19378C] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
        >
          <IconRefresh size={17} aria-hidden="true" />
          <span>Try Again</span>
        </button>
      </div>
    </motion.div>
  );
};

export default NoInternet;
